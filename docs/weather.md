# Weather icons in 1.3.1

Use these 48 icons for current conditions, forecasts and weather details. Version 1.3.1 adds 35 names alongside 13 existing icons. The suggested mappings below are for application code. The library supplies the icons and leaves provider selection and daylight handling to the app.

## Reference inventories

- [Open-Meteo WeatherCode](https://github.com/open-meteo/open-meteo/blob/main/Sources/App/Helper/WeatherCode.swift) defines 28 forecast codes. Daylight is a separate input.
- [Apple WeatherKit WeatherCondition](https://developer.apple.com/documentation/weatherkit/weathercondition) defines 34 conditions, including smoke, blowing snow and tropical storms.
- [QWeather Icons](https://github.com/qwd/Icons/blob/main/icons-list.json) lists 70 three-digit base codes. Excluding eight moon phases (800-807) leaves 61 conditions and one unknown value. Filled variants and warning codes are outside this count.

## Forecast mapping

The first column marks existing names with an asterisk. Paired names use day then night. For Open-Meteo and WeatherKit, select the variant using local daylight. Keep the provider's full description for accessible labels and severity. A shared icon can represent several levels of fog or rainfall at 16 px.

| Icon | Open-Meteo | WeatherKit | QWeather |
| --- | --- | --- | --- |
| sun* / moon* | 0 | clear | 100 / 150 |
| cloud-sun / cloud-moon | 1, 2 | mostlyClear, partlyCloudy | 102, 103 / 152, 153 |
| clouds | | mostlyCloudy | 101, 151 |
| cloud* | 3 | cloudy | 104 |
| cloud-drizzle | 51, 53, 55 | drizzle | 309 |
| cloud-rain-light | 61 | | 305, 314 |
| cloud-rain* | 63 | rain | 306, 315, 399 |
| cloud-rain-heavy | 65 | heavyRain | 307, 308, 310-312, 316-318 |
| cloud-freezing-rain | 56, 57, 66, 67 | freezingDrizzle, freezingRain | 313 |
| cloud-sun-rain / cloud-moon-rain | 80-82 | sunShowers (day) | 300, 301 / 350, 351 |
| cloud-snow-light | 71, 77 | flurries | 400, 408 |
| cloud-snow | 73 | snow | 401, 409, 499 |
| cloud-snow-heavy | 75 | heavySnow | 402, 410 |
| blizzard | | blizzard, blowingSnow | 403 |
| cloud-sleet | | sleet, wintryMix | 404, 405 |
| cloud-sun-snow / cloud-moon-snow | 85, 86 | sunFlurries (day) | 406, 407 / 456, 457 |
| cloud-lightning | | isolatedThunderstorms, scatteredThunderstorms | |
| cloud-lightning-rain | 95 | thunderstorms, strongStorms | 302, 303 |
| cloud-hail | | hail | |
| cloud-lightning-hail | 96, 99 | | 304 |
| fog | 45, 48 | foggy | 500, 501, 509, 510, 514, 515 |
| haze | | haze | 502, 511-513 |
| smoke | | smoky | |
| dust | | blowingDust | 503, 504 |
| dust-storm | | | 507, 508 |
| wind* | | breezy, windy | |
| hurricane | | hurricane, tropicalStorm | |
| tornado | | | |
| thermometer-hot | | hot | 900 |
| thermometer-cold | | frigid | 901 |
| cloud-unknown | fallback | fallback | 999 |

These 35 forecast names include a tornado for providers that report it separately. For codes 96 and 99, use the hail variant only when the feed specifies hail. Otherwise use cloud-lightning-rain. Use the neutral rain or snow icon when daylight is unavailable for showers.

## Weather details

Reuse thermometer (temperature), droplet (humidity), barometer (pressure), compass (wind direction), eye (visibility), snowflake (frost), sunrise and sunset. Add uv-index, air-quality, precipitation-chance, wind-gust and rainfall (accumulated amount). These 13 detail icons distinguish precipitation probability from measured totals.
