/* Minimal Zephyr logging stub for host C unit tests */
#ifndef TEST_STUB_ZEPHYR_LOGGING_LOG_H__
#define TEST_STUB_ZEPHYR_LOGGING_LOG_H__

#include <stdio.h>

#define LOG_LEVEL_ERR 1
#define LOG_LEVEL_WRN 2
#define LOG_LEVEL_INF 3
#define LOG_LEVEL_DBG 4

#define LOG_MODULE_REGISTER(name, level)
#define LOG_ERR(...) do { if (0) { printf(__VA_ARGS__); } } while (0)
#define LOG_WRN(...) do { if (0) { printf(__VA_ARGS__); } } while (0)
#define LOG_INF(...) do { if (0) { printf(__VA_ARGS__); } } while (0)
#define LOG_DBG(...) do { if (0) { printf(__VA_ARGS__); } } while (0)

#endif /* TEST_STUB_ZEPHYR_LOGGING_LOG_H__ */
