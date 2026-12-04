#pragma once
#include <stdint.h>

#ifdef ARDUINO
#include <Arduino.h>
#else
#define PROGMEM
#endif

#define ICON_WIDTH  24
#define ICON_HEIGHT 24
#define ICON_BYTES_PER_IMAGE 72

enum EssentialKnobIconId {
    ICON_ID_COFFEE = 0,
    ICON_ID_CLOCK = 1,
    ICON_ID_HOME = 2,
    ICON_ID_VOLUME_2 = 3,
    ICON_ID_VOLUME_X = 4,
    ICON_ID_HOURGLASS = 5,
    ICON_ID_MUSIC = 6,
    ICON_ID_PLAY = 7,
    ICON_ID_PAUSE = 8,
    ICON_ID_BRIEFCASE = 9,
    ICON_ID_SLIDERS = 10,
    ICON_ID_CODE = 11,
    ICON_ID_TERMINAL = 12,
    ICON_ID_ZAP = 13,
    ICON_ID_FOLDER = 14,
    ICON_ID_SEARCH = 15,
    ICON_ID_BOOKMARK = 16,
    ICON_ID_REPEAT = 17,
    ICON_ID_SHUFFLE = 18,
    ICON_ID_RADIO = 19,
    ICON_ID_EYE = 20,
    ICON_ID_SUN = 21,
    ICON_ID_MOON = 22,
    ICON_ID_POWER = 23,
    ICON_ID_BOX = 24,
    ICON_ID_PENCIL = 25,
    ICON_ID_TRASH = 26,
    ICON_ID_CHECK = 27,
    ICON_ID_DOWNLOAD = 28,
    ICON_ID_SAVE = 29,
    ICON_ID_COPY = 30,
    ICON_ID_CAMERA = 31,
    ICON_ID_HEART = 32,
    ICON_ID_GLOBE = 33,
    ICON_ID_BATTERY = 34,
    ICON_ID_WIFI = 35,
    ICON_ID_COUNT
};

extern const uint8_t icon_coffee_24x24[] PROGMEM;
extern const uint8_t icon_clock_24x24[] PROGMEM;
extern const uint8_t icon_home_24x24[] PROGMEM;
extern const uint8_t icon_volume_2_24x24[] PROGMEM;
extern const uint8_t icon_volume_x_24x24[] PROGMEM;
extern const uint8_t icon_hourglass_24x24[] PROGMEM;
extern const uint8_t icon_music_24x24[] PROGMEM;
extern const uint8_t icon_play_24x24[] PROGMEM;
extern const uint8_t icon_pause_24x24[] PROGMEM;
extern const uint8_t icon_briefcase_24x24[] PROGMEM;
extern const uint8_t icon_sliders_24x24[] PROGMEM;
extern const uint8_t icon_code_24x24[] PROGMEM;
extern const uint8_t icon_terminal_24x24[] PROGMEM;
extern const uint8_t icon_zap_24x24[] PROGMEM;
extern const uint8_t icon_folder_24x24[] PROGMEM;
extern const uint8_t icon_search_24x24[] PROGMEM;
extern const uint8_t icon_bookmark_24x24[] PROGMEM;
extern const uint8_t icon_repeat_24x24[] PROGMEM;
extern const uint8_t icon_shuffle_24x24[] PROGMEM;
extern const uint8_t icon_radio_24x24[] PROGMEM;
extern const uint8_t icon_eye_24x24[] PROGMEM;
extern const uint8_t icon_sun_24x24[] PROGMEM;
extern const uint8_t icon_moon_24x24[] PROGMEM;
extern const uint8_t icon_power_24x24[] PROGMEM;
extern const uint8_t icon_box_24x24[] PROGMEM;
extern const uint8_t icon_pencil_24x24[] PROGMEM;
extern const uint8_t icon_trash_24x24[] PROGMEM;
extern const uint8_t icon_check_24x24[] PROGMEM;
extern const uint8_t icon_download_24x24[] PROGMEM;
extern const uint8_t icon_save_24x24[] PROGMEM;
extern const uint8_t icon_copy_24x24[] PROGMEM;
extern const uint8_t icon_camera_24x24[] PROGMEM;
extern const uint8_t icon_heart_24x24[] PROGMEM;
extern const uint8_t icon_globe_24x24[] PROGMEM;
extern const uint8_t icon_battery_24x24[] PROGMEM;
extern const uint8_t icon_wifi_24x24[] PROGMEM;

const uint8_t* getIconBitmap(EssentialKnobIconId iconId);
const char* getIconName(EssentialKnobIconId iconId);
