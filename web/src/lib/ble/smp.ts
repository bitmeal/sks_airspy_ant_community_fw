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

    // https://github.com/mcu-tools/mcuboot/blob/main/docs/design.md
    MCUBOOT_IMAGE_TLV_KEYHASH: 0x01, // hash of the public key
    MCUBOOT_IMAGE_TLV_PUBKEY: 0x02, // public key
    MCUBOOT_IMAGE_TLV_SHA256: 0x10, // SHA256 of image hdr and body
    MCUBOOT_IMAGE_TLV_SHA384: 0x11, // SHA384 of image hdr and body
    MCUBOOT_IMAGE_TLV_SHA512: 0x12, // SHA512 of image hdr and body
    MCUBOOT_IMAGE_TLV_RSA2048_PSS: 0x20, // RSA2048 of hash output
    MCUBOOT_IMAGE_TLV_ECDSA224: 0x21, // ECDSA of hash output - Not supported anymore
    MCUBOOT_IMAGE_TLV_ECDSA_SIG: 0x22, // ECDSA of hash output
    MCUBOOT_IMAGE_TLV_RSA3072_PSS: 0x23, // RSA3072 of hash output
    MCUBOOT_IMAGE_TLV_ED25519: 0x24, // ed25519 of hash output
    MCUBOOT_IMAGE_TLV_SIG_PURE: 0x25, // Indicator that attached signature has been prepared over image rather than its digest.
    MCUBOOT_IMAGE_TLV_ENC_RSA2048: 0x30, // Key encrypted with RSA-OAEP-2048
    MCUBOOT_IMAGE_TLV_ENC_KW: 0x31, // Key encrypted with AES-KW 128 or 256
    MCUBOOT_IMAGE_TLV_ENC_EC256: 0x32, // Key encrypted with ECIES-EC256
    MCUBOOT_IMAGE_TLV_ENC_X25519: 0x33, // Key encrypted with ECIES-X25519
    MCUBOOT_IMAGE_TLV_ENC_X25519_SHA512: 0x34, // Key exchange using ECIES-X25519 and SHA512 for MAC tag and HKDF in key derivation process
    MCUBOOT_IMAGE_TLV_DEPENDENCY: 0x40, // Image depends on other image
    MCUBOOT_IMAGE_TLV_SEC_CNT: 0x50, // security counter
    MCUBOOT_IMAGE_TLV_BOOT_RECORD: 0x60, // measured boot record

    MCUBOOT_IMAGE_TLV_DECOMP_SIZE: 0x70, // Decompressed image size excluding header/TLVs
    MCUBOOT_IMAGE_TLV_DECOMP_SHA: 0x71, // Decompressed image shaX hash
    MCUBOOT_IMAGE_TLV_DECOMP_SIGNATURE: 0x72, // Decompressed image signature
    MCUBOOT_IMAGE_TLV_COMP_DEC_SIZE: 0x73, // Compressed decrypted image size

    MCUBOOT_IMAGE_TLV_UUID_VID: 0x74, // Vendor unique identifier
    MCUBOOT_IMAGE_TLV_UUID_CID: 0x75, // Device class unique identifier
};


