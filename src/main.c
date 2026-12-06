/*
 * Copyright (c) 2026 Arne Wendt (@bitmeal)
 * SPDX-License-Identifier: MPL-2.0
 */

#include <stdlib.h>
#include <zephyr/kernel.h>
#include <zephyr/sys/atomic.h>

#include <zephyr/device.h>
#include <zephyr/devicetree.h>
#include <zephyr/drivers/gpio.h>

#include <zephyr/pm/device.h>
#include <zephyr/sys/poweroff.h>

#include <zephyr/mgmt/mcumgr/mgmt/mgmt.h>
#include <zephyr/mgmt/mcumgr/mgmt/callbacks.h>

#include <zephyr/logging/log.h>
LOG_MODULE_REGISTER(main, LOG_LEVEL_INF);

#include "retained.h"
#include "settings.h"

#include "bluetooth.h"
#include "ant.h"
#include "spi.h"


static const struct gpio_dt_spec wake_signal = GPIO_DT_SPEC_GET(DT_ALIAS(wake_pin), gpios);

#define SUPERVISION_CYCLE_TIME_MS 1000
#define SYS_POWEROFF_DELAY 500

static atomic_t dfu_in_progress = ATOMIC_INIT(0);

static void poweroff(struct k_work *work);
K_WORK_DELAYABLE_DEFINE(poweroff_work, poweroff);

static void supervise(struct k_work *work);
K_WORK_DELAYABLE_DEFINE(supervision_work, supervise);

static bool poweroff_is_blocked(void)
{
	if (bluetooth_is_active()) {
		return true;
	}

	/* Clear stale DFU flag if BLE has already shut down */
	if (atomic_get(&dfu_in_progress) != 0) {
		atomic_set(&dfu_in_progress, 0);
	}

	return false;
}

static enum mgmt_cb_return dfu_status_cb(uint32_t event, enum mgmt_cb_return _prev_status,
                                int32_t *_rc, uint16_t *_group, bool *_abort_more,
                                void *_data, size_t _data_size)
{
	ARG_UNUSED(_prev_status);
	ARG_UNUSED(_rc);
	ARG_UNUSED(_group);
	ARG_UNUSED(_abort_more);
	ARG_UNUSED(_data);
	ARG_UNUSED(_data_size);

	if (event == MGMT_EVT_OP_IMG_MGMT_DFU_STARTED) {
		atomic_set(&dfu_in_progress, 1);
		LOG_INF("DFU started; blocking poweroff");
	} else if (event == MGMT_EVT_OP_IMG_MGMT_DFU_STOPPED) {
		atomic_set(&dfu_in_progress, 0);
		LOG_INF("DFU stopped");
	} else if (event == MGMT_EVT_OP_IMG_MGMT_DFU_PENDING) {
		atomic_set(&dfu_in_progress, 0);
		// reset boot count on firmware update
		retained_reset_boots();

		LOG_INF("Reset boot count after DFU; enable BT on next boot");
	}

	return MGMT_CB_OK;
}

static struct mgmt_callback dfu_started_reg = {
	.callback = dfu_status_cb,
	.event_id = MGMT_EVT_OP_IMG_MGMT_DFU_STARTED,
};

static struct mgmt_callback dfu_stopped_reg = {
	.callback = dfu_status_cb,
	.event_id = MGMT_EVT_OP_IMG_MGMT_DFU_STOPPED,
};

static struct mgmt_callback dfu_pending_reg = {
	.callback = dfu_status_cb,
	.event_id = MGMT_EVT_OP_IMG_MGMT_DFU_PENDING,
};

static void poweroff(struct k_work *work)
{
	if (poweroff_is_blocked())
	{
		LOG_INF("Poweroff deferred: BLE/DFU active");
		k_work_schedule(&supervision_work, K_MSEC(SUPERVISION_CYCLE_TIME_MS));
		return;
	}

	if (gpio_pin_get_dt(&wake_signal) != 0)
	{
		LOG_INF("Poweroff cancelled: wake signal active again");
		k_work_schedule(&supervision_work, K_MSEC(SUPERVISION_CYCLE_TIME_MS));
		return;
	}

	int ret = gpio_pin_interrupt_configure_dt(&wake_signal, GPIO_INT_LEVEL_ACTIVE);

	if (ret != 0)
	{
		LOG_ERR("Error %d: failed to configure interrupt on %s pin %d",
			ret, wake_signal.port->name, wake_signal.pin);

		k_work_schedule(&supervision_work, K_MSEC(SUPERVISION_CYCLE_TIME_MS));
	}
	else
	{
		LOG_INF("Set up wake signal at %s pin %d", wake_signal.port->name, wake_signal.pin);

		/* Cleanly shut down radios and flush pending settings before poweroff */
		(void)stop_ant_device();
		(void)stop_bluetooth_services();

		/* Update the retained state */
		retained_inc_off_count();

		LOG_INF("Powering OFF NOW");
		sys_poweroff();

		// infinite loop for emulated power off
		while(true){ continue; }
	}
}

static void supervise(struct k_work *work)
{
	int val = gpio_pin_get_dt(&wake_signal);

	if (val == 0)
	{
		if (poweroff_is_blocked())
		{
			LOG_DBG("Wake signal inactive, deferring poweroff while BLE/DFU is active");
			k_work_schedule(&supervision_work, K_MSEC(SUPERVISION_CYCLE_TIME_MS));
		}
		else
		{
			LOG_INF("Will power off in %dms", SYS_POWEROFF_DELAY);
			k_work_schedule(&poweroff_work, K_MSEC(SYS_POWEROFF_DELAY));
		}
	}
	else
	{
		k_work_schedule(&supervision_work, K_MSEC(SUPERVISION_CYCLE_TIME_MS));
	}
}

int main(void)
{
	int ret;

	///////////////////////////////////////////
	LOG_INF("reading BOOT state...");

	bool retained_ok = retained_validate();
	if( !retained_ok )
	{
		LOG_WRN("Retained data is INVALID; initializing");
	}

	/* Increment for this boot attempt and update. */
	uint32_t boots = retained_inc_boots();

	LOG_INF("Boot: %u; Uptime: %llus", boots, retained_get_uptime_seconds());

	///////////////////////////////////////////
	LOG_INF("registering management callbacks...");
	mgmt_callback_register(&dfu_started_reg);
	mgmt_callback_register(&dfu_stopped_reg);
	mgmt_callback_register(&dfu_pending_reg);

	///////////////////////////////////////////
	LOG_INF("initializing settings storage...");
	ret = start_settings_subsys();
	if (ret != 0)
	{
		LOG_ERR("Settings subsystem failed to initialize (rc %d)", ret);
	}

	///////////////////////////////////////////
	if( boots <= 1U )
	{
		LOG_INF("starting bluetooth services...");

		start_bluetooth_services();
		LOG_INF("OK bluetooth advertising");
	}
	else
	{
		LOG_INF("will not start bluetooth");
	}
	///////////////////////////////////////////
	LOG_INF("starting ANT+ device...");

	ret = start_ant_device();
	if (ret != 0)
	{
		LOG_ERR("ANT+ device failed to start (rc %d)", ret);
	}
	else
	{
		LOG_INF("OK ANT+ device");
	}

	///////////////////////////////////////////
	LOG_INF("starting GPIO and power management...");

	if (!gpio_is_ready_dt(&wake_signal))
	{
		LOG_ERR("Error: wake signal device %s is not ready",
				wake_signal.port->name);
		return EXIT_FAILURE;
	}

	ret = gpio_pin_configure_dt(&wake_signal, GPIO_INPUT);
	if (ret != 0)
	{
		LOG_ERR("Error %d: failed to configure %s pin %d",
			   ret, wake_signal.port->name, wake_signal.pin);
		return EXIT_FAILURE;
	}

	///////////////////////////////////////////
	LOG_INF("starting SPI sensor interface...");
	ret = spim_init();
	if (ret != 0)
	{
		LOG_ERR("SPI sensor interface failed to initialize (rc %d)", ret);
	}

	///////////////////////////////////////////
	LOG_INF("Scheduling application supervision");
	k_work_schedule(&supervision_work, K_MSEC(SUPERVISION_CYCLE_TIME_MS));
	

	return EXIT_SUCCESS;
}
