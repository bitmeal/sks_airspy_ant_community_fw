CC ?= gcc
CFLAGS := -std=c11 -Wall -Wextra -Werror -O2 -I../stubs -I../../include

SRCS := \
	test_lot1.c \
	../../src/sensor.c \
	../../src/ant_profiles/ant_tpms/pages/ant_tpms_page_1.c \
	../../src/ant_profiles/ant_tpms/pages/ant_tpms_page_16.c \
	../../src/ant_profiles/ant_common/pages/ant_common_page_82.c

TARGET := test_lot1

.PHONY: all test clean

all: $(TARGET)

$(TARGET): $(SRCS)
	$(CC) $(CFLAGS) -o $@ $(SRCS)

test: $(TARGET)
	./$(TARGET)

clean:
	rm -f $(TARGET)
