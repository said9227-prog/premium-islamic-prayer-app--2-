package com.premium.prayertimes.domain.model

data class CityModel(
    val id: String, val nameAr: String, val nameEn: String,
    val countryAr: String, val countryEn: String,
    val lat: Double, val lng: Double, val tz: Double, val methodId: String,
)

data class TimesMillis(
    val fajr: Long, val sunrise: Long, val dhuhr: Long,
    val asr: Long, val maghrib: Long, val isha: Long,
)

data class DayPrayerTimes(
    val dateKey: String, val city: CityModel, val times: TimesMillis, val source: String,
)

enum class Prayer { FAJR, SUNRISE, DHUHR, ASR, MAGHRIB, ISHA }
