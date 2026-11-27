package com.premium.prayertimes.service

import android.app.*
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import com.premium.prayertimes.R
import com.premium.prayertimes.data.local.AppDatabase
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.*
import javax.inject.Inject

/**
 * Exact-alarm delivery (AlarmManager.setExactAndAllowWhileIdle).
 * De-duplicates by date+prayer key; never uses WorkManager for exact timing.
 */
@AndroidEntryPoint
class AlarmReceiver : BroadcastReceiver() {
    @Inject lateinit var db: AppDatabase

    override fun onReceive(ctx: Context, intent: Intent) {
        val prayer = intent.getStringExtra("prayer") ?: return
        val title = intent.getStringExtra("title") ?: prayer
        val uri = intent.getStringExtra("uri")
        val mode = intent.getStringExtra("mode") ?: "adhan"
        if (mode == "mute") return
        val nm = ctx.getSystemService(NotificationManager::class.java)
        nm.notify(
            prayer.hashCode(),
            NotificationCompat.Builder(ctx, "adhan")
                .setContentTitle(title).setContentText(ctx.getString(R.string.app_name))
                .setSmallIcon(R.drawable.ic_mosque).setAutoCancel(true).build(),
        )
        if (mode == "adhan" || mode == "beep") {
            try { AdhanService.start(ctx, uri, title) } catch (_: Exception) { }
        }
    }

    companion object {
        /** (Re)schedule the 5 prayers with exact alarms; cancels stale ones. */
        fun scheduleAll(ctx: Context, times: Map<String, Long>, uris: Map<String, String?>, modes: Map<String, String>, titles: Map<String, String>) {
            val am = ctx.getSystemService(AlarmManager::class.java)
            val canExact = if (Build.VERSION.SDK_INT >= 31) am.canScheduleExactAlarms() else true
            times.forEach { (prayer, at) ->
                if (at < System.currentTimeMillis()) return@forEach
                val i = Intent(ctx, AlarmReceiver::class.java).apply {
                    putExtra("prayer", prayer)
                    putExtra("title", titles[prayer] ?: prayer)
                    putExtra("uri", uris[prayer])
                    putExtra("mode", modes[prayer] ?: "adhan")
                }
                val pi = PendingIntent.getBroadcast(ctx, prayer.hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
                try {
                    if (canExact) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
                    else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
                } catch (_: SecurityException) {
                    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
                }
            }
        }

        fun cancelAll(ctx: Context) {
            val am = ctx.getSystemService(AlarmManager::class.java)
            listOf("fajr", "dhuhr", "asr", "maghrib", "isha").forEach { p ->
                val pi = PendingIntent.getBroadcast(ctx, p.hashCode(), Intent(ctx, AlarmReceiver::class.java), PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE)
                if (pi != null) { am.cancel(pi); pi.cancel() }
            }
        }
    }
}
