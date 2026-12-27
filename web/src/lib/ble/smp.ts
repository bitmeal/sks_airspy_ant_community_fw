// import * as mcumgr from '#lib/ble/mcumgr-web/js/mcumgr.js';
import * as mcumgr from 'mcumgr-web';

// eslint-disable-next-line no-unused-vars
const { MCUManager: _MCUManager, default: _default, ...SMPConstants } = mcumgr;

// extend SMP constants
export const SMP = {
    ...SMPConstants,

    // OS group
    OS_MGMT_ID_MCUMGR_PARAM: 6,
    OS_MGMT_ID_OS_APP_INFO: 7,
    OS_MGMT_ID_BOOT_INFO: 7,

    // Image group
    IMG_MGMT_ID_SLOT_INFO: 6,

    // Config/Settings group
    CONFIG_MGMT_ID_READ_WRITE: 0,
    CONFIG_MGMT_ID_DELETE: 1,
    CONFIG_MGMT_ID_COMMIT: 2,
    CONFIG_MGMT_ID_LOAD_SAVE: 3,
};


