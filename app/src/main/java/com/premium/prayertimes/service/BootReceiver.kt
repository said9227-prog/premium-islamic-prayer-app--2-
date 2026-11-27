package com.premium.prayertimes.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.premium.prayertimes.data.datastore.PreferencesManager
import com.premium.prayertimes.data.local.AppDatabase
import com.premium.prayertimes.domain.engine.PrayerEngine
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.*
import java.time.LocalDate
import java.time.ZoneId
import javax.inject.Inject

/** Re-schedule after reboot / timezone / date change / app update. */
@AndroidEntryPoint
class BootReceiver : BroadcastReceiver() {
    @Inject lateinit var db: AppDatabase
    @Inject lateinit var prefs: PreferencesManager
    @Inject lateinit var engine: PrayerEngine

    override fun onReceive(ctx: Context, intent: Intent) {
        if (intent.action !in setOf(
                Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_TIME_CHANGED,
                Intent.ACTION_TIMEZONE_CHANGED, Intent.ACTION_MY_PACKAGE_REPLACED,
                Intent.ACTION_DATE_CHANGED, Intent.ACTION_LOCALE_CHANGED,
            )
        ) return
        CoroutineScope(Dispatchers.IO).launch {
            runCatching {
                val dao = db.dao()
                val city = dao.selectedCity() ?: return@launch
                val method = prefs.get(PreferencesManager.METHOD, city.methodId)
                val asr = prefs.get(PreferencesManager.ASR, "shafi")
                val t = engine.compute(
                    LocalDate.now(ZoneId.systemDefault()), city.lat, city.lng, city.tz,
                    method, asr, emptyMap(), 18.5, 17.0,
                )
                val adhan = dao.adhan()
                val modes = mapOf(
                    "fajr" to (adhan?.fajrMode ?: "adhan"), "dhuhr" to (adhan?.dhuhrMode ?: "adhan"),
                    "asr" to (adhan?.asrMode ?: "adhan"), "maghrib" to (adhan?.maghribMode ?: "adhan"),
                    "isha" to (adhan?.ishaMode ?: "adhan"),
                )
                val uris = mapOf(
                    "fajr" to if (adhan?.useSeparateFajr == true) adhan.fajrUri else adhan?.unifiedUri,
                    "dhuhr" to adhan?.unifiedUri, "asr" to adhan?.unifiedUri,
                    "maghrib" to adhan?.unifiedUri, "isha" to adhan?.unifiedUri,
                )
                AlarmReceiver.cancelAll(ctx)
                AlarmReceiver.scheduleAll(
                    ctx,
                    mapOf("fajr" to t.fajr, "dhuhr" to t.dhuhr, "asr" to t.asr, "maghrib" to t.maghrib, "isha" to t.isha),
                    uris, modes,
                    mapOf("fajr" to "أذان الفجر", "dhuhr" to "أذان الظهر", "asr" to "أذان العصر", "maghrib" to "أذان المغرب", "isha" to "أذان العشاء"),
                )
            }
        }
    }
}
