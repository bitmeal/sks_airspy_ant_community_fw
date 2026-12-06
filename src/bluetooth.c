/*
 * Copyright (c) 2026 Arne Wendt (@bitmeal)
 * SPDX-License-Identifier: MPL-2.0
 */

#include <errno.h>
#include <stdio.h>
#include <string.h>
#include <zephyr/bluetooth/bluetooth.h>
#include <zephyr/bluetooth/conn.h>
#include <zephyr/bluetooth/gatt.h>
#include <zephyr/sys/atomic.h>
#include <zephyr/sys/byteorder.h>

#include <zephyr/mgmt/mcumgr/transport/smp_bt.h>

#include <zephyr/logging/log_backend_ble.h>

#include "ant.h"
#include "bluetooth.h"
#include "common.h"
#include "retained.h"
#include "settings.h"

#include <zephyr/sys/reboot.h>


#include <zephyr/logging/log.h>
LOG_MODULE_REGISTER(bt, LOG_LEVEL_INF);

#define BT_DISABLE_DELAY 30000
#define BT_DISABLE_RESCHEDULE 500

static atomic_t bt_active = ATOMIC_INIT(0);
static atomic_t bt_connected = ATOMIC_INIT(0);
static atomic_t bt_adv_running = ATOMIC_INIT(0);
static atomic_t bt_smp_registered = ATOMIC_INIT(1);
static atomic_t bt_enabled = ATOMIC_INIT(0);

static int shutdown_bluetooth(void);

static void advertise(struct k_work *work);
K_WORK_DEFINE(advertise_work, advertise);

static void disable_bt(struct k_work *work);
K_WORK_DELAYABLE_DEFINE(disable_bt_work, disable_bt);

static void connected(struct bt_conn *conn, uint8_t err);
static void disconnected(struct bt_conn *conn, uint8_t reason);
BT_CONN_CB_DEFINE(conn_callbacks) = {
	.connected = connected,
	.disconnected = disconnected,
};

// BEGIN config service

static void reboot_work_wrapper(struct k_work *work)
{
	ARG_UNUSED(work);
	(void)stop_ant_device();
	retained_update();
	sys_reboot(SYS_REBOOT_COLD);
}

#define REBOOT_DELAY_MS 250
K_WORK_DELAYABLE_DEFINE(reboot_work, reboot_work_wrapper);


#define DEVICE_ID_SIZE 2

static ssize_t cfg_srv_devid_chrx_on_write_cb(struct bt_conn *conn,
			  const struct bt_gatt_attr *attr,
			  const void *buf,
			  uint16_t len,
			  uint16_t offset,
			  uint8_t flags)
{
	LOG_DBG("Received BT data, handle %d, conn %p", attr->handle, (void *)conn);

	if (offset != 0)
	{
		LOG_WRN("rejecting device_id write with invalid offset %u", offset);
		return BT_GATT_ERR(BT_ATT_ERR_INVALID_OFFSET);
	}

	if (len != DEVICE_ID_SIZE)
	{
		LOG_WRN("rejecting device_id write with invalid len %u (expected %u)", len, DEVICE_ID_SIZE);
		return BT_GATT_ERR(BT_ATT_ERR_INVALID_ATTRIBUTE_LEN);
	}

	uint16_t device_id = sys_get_le16(buf);
	if (device_id == 0x0000U)
	{
		LOG_WRN("rejecting invalid ANT+ device_id 0x0000");
		return BT_GATT_ERR(BT_ATT_ERR_VALUE_NOT_ALLOWED);
	}

	int rc = settings_save_one(DEVICE_ID_SETTINGS_KEY, &device_id, sizeof(device_id));
	if (rc)
	{
		LOG_WRN("failed writing setting for %s; (rc %d)", DEVICE_ID_SETTINGS_KEY, rc);
		return BT_GATT_ERR(BT_ATT_ERR_UNLIKELY);
	}

	LOG_INF("set %s: %u", DEVICE_ID_SETTINGS_KEY, device_id);
	LOG_INF("scheduling reboot");

	// schedule reboot
	k_work_schedule(&reboot_work, K_MSEC(REBOOT_DELAY_MS));

	// we processed the whole message; signal to stack
	return len;
}


BT_GATT_SERVICE_DEFINE(
	cfg_srv,
	BT_GATT_PRIMARY_SERVICE(BT_CFG_SRV_UUID),
    BT_GATT_CHARACTERISTIC(BT_CFG_SRV_DEVID_CHRX_UUID,
                    BT_GATT_CHRC_WRITE_WITHOUT_RESP,
                    BT_GATT_PERM_WRITE,
                    NULL, cfg_srv_devid_chrx_on_write_cb, NULL),
);

// END config service

static const struct bt_data advertising_data[] = {
	// Flags
	BT_DATA_BYTES(BT_DATA_FLAGS, (BT_LE_AD_GENERAL | BT_LE_AD_NO_BREDR)),

	// Services: only one; remaining in scan response data
	// SMP/DFU Service
	BT_DATA_BYTES(BT_DATA_UUID128_ALL,
		      0x84, 0xaa, 0x60, 0x74, 0x52, 0x8a, 0x8b, 0x86,
		      0xd3, 0x4c, 0xb7, 0x1d, 0x1d, 0xdc, 0x53, 0x8d),
};

// struct bt_data scan_response_data[1];
char bt_name[CONFIG_BT_DEVICE_NAME_MAX + 1];

static struct bt_data scan_data[] = {
	// Device Name; has to be updated and set at runtime!
	BT_DATA(BT_DATA_NAME_COMPLETE, NULL, 0),
	// Appearance
	BT_DATA_BYTES(BT_DATA_GAP_APPEARANCE,
		(CONFIG_BT_DEVICE_APPEARANCE >> 0) & 0xff,
		(CONFIG_BT_DEVICE_APPEARANCE >> 8) & 0xff),
};


static void auth_cancel(struct bt_conn *conn)
{
	char addr[BT_ADDR_LE_STR_LEN];

	bt_addr_le_to_str(bt_conn_get_dst(conn), addr, sizeof(addr));

	LOG_DBG("Pairing cancelled: %s", addr);
}

static struct bt_conn_auth_cb auth_cb_display = {
	.cancel = auth_cancel,
};

static void advertise(struct k_work *work)
{
	if (!atomic_get(&bt_enabled)) {
		return;
	}

	int rc = bt_le_adv_start(BT_LE_ADV_CONN, advertising_data, ARRAY_SIZE(advertising_data), scan_data, ARRAY_SIZE(scan_data));
	if (rc && rc != -EALREADY) {
		LOG_ERR("Advertising failed to start (rc %d)", rc);
		return;
	}
	else
	{
		atomic_set(&bt_adv_running, 1);
		LOG_INF("Advertising successfully started with DFU service");
	}
}

static void connected(struct bt_conn *conn, uint8_t err)
{
	if (err) {
		LOG_ERR("Bluetooth Connection failed (err %#02x)", err);
	} else {
		atomic_set(&bt_adv_running, 0);
		atomic_inc(&bt_connected);
		LOG_INF("Bluetooth Connected");
		LOG_INF("Canceling Bluetooth disable task; staying alive");
		k_work_cancel_delayable(&disable_bt_work);
	}
}

static void disconnected(struct bt_conn *conn, uint8_t reason)
{
	if (atomic_get(&bt_connected) > 0) {
		atomic_dec(&bt_connected);
	}
	LOG_INF("Bluetooth Disconnected (reason %#02x)", reason);
	if (atomic_get(&bt_enabled)) {
		k_work_submit(&advertise_work);

		LOG_INF("Scheduling Bluetooth shutdown in %dms", BT_DISABLE_DELAY);
		k_work_schedule(&disable_bt_work, K_MSEC(BT_DISABLE_DELAY));
	}
}

static void disable_bt(struct k_work *work)
{
	if (atomic_get(&bt_connected) > 0) {
		LOG_INF("Bluetooth connected; skipping scheduled shutdown");
		return;
	}

	int rc = shutdown_bluetooth();
	if(rc != 0)
	{
		LOG_ERR("Failed disabling Bluetooth after %dms. Rescheduling for %dms", BT_DISABLE_DELAY, BT_DISABLE_RESCHEDULE);
		k_work_schedule(&disable_bt_work, K_MSEC(BT_DISABLE_RESCHEDULE));
	}
	else
	{
		LOG_INF("Bluetooth shutdown OK");
	}
}

static void bt_ready(int err)
{
	if (err != 0) {
		LOG_ERR("Bluetooth failed to initialise: %d", err);
		atomic_set(&bt_active, 0);
		return;
	}

	atomic_set(&bt_enabled, 1);
	bt_conn_auth_cb_register(&auth_cb_display);

	// construct dynamic device name
	uint16_t device_id;
	if(load_immediate_value(DEVICE_ID_SETTINGS_KEY, &device_id, sizeof(device_id)) != EXIT_SUCCESS || device_id == 0x0000U)
	{
		device_id = get_hwid_16bit();
		LOG_WRN("failed reading valid %s to set BT name; falling back to HW ID %u", DEVICE_ID_SETTINGS_KEY, device_id);
	}

	snprintf(bt_name, sizeof(bt_name), "%s %05u", CONFIG_BT_DEVICE_NAME, device_id);
	LOG_INF("BT name: %s", bt_name);

	// update scan response data with name
	scan_data[0] = (struct bt_data) BT_DATA(BT_DATA_NAME_COMPLETE, bt_name, strlen(bt_name));

	bt_set_name(bt_name);

	k_work_submit(&advertise_work);

	LOG_INF("Bluetooth enabled");

	LOG_INF("Scheduling Bluetooth shutdown in %dms", BT_DISABLE_DELAY);
	k_work_schedule(&disable_bt_work, K_MSEC(BT_DISABLE_DELAY));
}

#if CONFIG_LOG_BACKEND_BLE
void logging_backend_ble_hook(bool status, void *ctx)
{
	ARG_UNUSED(ctx);

	if (status) {
		LOG_DBG("BLE Logger Backend enabled.");
	} else {
		LOG_DBG("BLE Logger Backend disabled.");
	}
}
#endif

bool bluetooth_is_active(void)
{
	return (atomic_get(&bt_active) != 0) || (atomic_get(&bt_connected) != 0);
}

void start_bluetooth_services(void)
{
	int rc;

#if CONFIG_LOG_BACKEND_BLE
	logger_backend_ble_set_hook(logging_backend_ble_hook, NULL);
#endif

	atomic_set(&bt_active, 1);
	rc = bt_enable(bt_ready);
	
	if (rc != 0) {
		atomic_set(&bt_active, 0);
		LOG_ERR("Bluetooth enable failed: %d", rc);
	}
}

int stop_bluetooth_services(void)
{
	k_work_cancel_delayable(&disable_bt_work);
	k_work_cancel(&advertise_work);

	if (!atomic_get(&bt_enabled) && !atomic_get(&bt_active)) {
		return 0;
	}

	return shutdown_bluetooth();
}

static int shutdown_bluetooth(void)
{
	int rc;

	if (atomic_get(&bt_connected) > 0) {
		LOG_WRN("Refusing Bluetooth shutdown while connected");
		return -EBUSY;
	}

	if (atomic_get(&bt_adv_running)) {
		rc = bt_le_adv_stop();
		if (rc != 0 && rc != -EALREADY) {
			LOG_ERR("Failed to stop bluetooth advertising: %d", rc);
			return rc;
		}
		atomic_set(&bt_adv_running, 0);
	}

	if (atomic_get(&bt_smp_registered)) {
		rc = smp_bt_unregister();
		if (rc != 0) {
			LOG_ERR("Failed to unregister McuMgr SMP service: %d", rc);
			return rc;
		}
		atomic_set(&bt_smp_registered, 0);
	}

	if (atomic_get(&bt_enabled)) {
		rc = bt_disable();
		if (rc != 0 && rc != -EALREADY) {
			LOG_ERR("Failed to disable Bluetooth: %d", rc);
			return rc;
		}
		atomic_set(&bt_enabled, 0);
	}

	atomic_set(&bt_active, 0);
	return 0;
}
