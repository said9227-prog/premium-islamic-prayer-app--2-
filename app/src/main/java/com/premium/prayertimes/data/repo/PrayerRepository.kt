package com.premium.prayertimes.data.repo

import com.premium.prayertimes.data.datastore.PreferencesManager
import com.premium.prayertimes.data.local.*
import com.premium.prayertimes.domain.engine.PrayerEngine
import com.premium.prayertimes.domain.model.*
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import java.time.LocalDate
import java.time.ZoneId

class PrayerRepository(
    private val db: PrayerDaoHolder,
    private val prefs: PreferencesManager,
    private val engine: PrayerEngine,
) {
    constructor(db: AppDatabase, prefs: PreferencesManager, engine: PrayerEngine) :
        this(PrayerDaoHolder(db.dao()), prefs, engine)

    /** Local-first: always compute offline; API sync is on-demand only. */
    fun todayTimesFlow(): Flow<DayPrayerTimes> = flow {
        val city = db.dao.selectedCity() ?: seedDefaultCity()
        val methodId = prefs.get(PreferencesManager.METHOD, city.methodId)
        val asr = prefs.get(PreferencesManager.ASR, "shafi")
        val adjust = mapOf(
            "fajr" to prefs.getAdjust("fajr"), "dhuhr" to prefs.getAdjust("dhuhr"),
            "asr" to prefs.getAdjust("asr"), "maghrib" to prefs.getAdjust("maghrib"),
            "isha" to prefs.getAdjust("isha"),
        )
        val fajrA = prefs.get(PreferencesManager.FAJR_ANGLE, 18.5)
        val ishaA = prefs.get(PreferencesManager.ISHA_ANGLE, 17.0)
        val zone = ZoneId.systemDefault()
        val date = LocalDate.now(zone)
        val t = engine.compute(date, city.lat, city.lng, city.tz, methodId, asr, adjust, fajrA, ishaA)
        db.dao.saveTimes(PrayerTimesEntity(date.toString(), t.fajr, t.sunrise, t.dhuhr, t.asr, t.maghrib, t.isha, "local", System.currentTimeMillis()))
        emit(DayPrayerTimes(date.toString(), city.toModel(), t, "local"))
    }

    private suspend fun seedDefaultCity(): CityEntity {
        val c = CityEntity("makkah", "مكة المكرمة", "Makkah", "السعودية", "Saudi Arabia", 21.3891, 39.8579, 3.0, "makkah", true, true)
        db.dao.upsertCity(c)
        return c
    }
}

@JvmInline value class PrayerDaoHolder(val dao: PrayerDao)

private fun CityEntity.toModel() = CityModel(id, nameAr, nameEn, countryAr, countryEn, lat, lng, tz, methodId)
