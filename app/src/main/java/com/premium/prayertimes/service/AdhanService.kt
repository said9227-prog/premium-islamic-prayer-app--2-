package com.premium.prayertimes.service

import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.net.Uri
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer
import com.premium.prayertimes.R
import dagger.hilt.android.AndroidEntryPoint

/**
 * Foreground playback of the user-picked adhan file (Storage Access Framework URI).
 * Respects Do-Not-Disturb + device volume (ExoPlayer). Missing/revoked files
 * fall back to notification-only so alarms never crash.
 */
@AndroidEntryPoint
class AdhanService : Service() {
    private var player: ExoPlayer? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val uri = intent?.getStringExtra(EXTRA_URI)?.let(Uri::parse)
        val title = intent?.getStringExtra(EXTRA_TITLE) ?: getString(R.string.app_name)
        val notif = NotificationCompat.Builder(this, CHANNEL)
            .setContentTitle(title)
            .setContentText(getString(R.string.app_name))
            .setSmallIcon(R.drawable.ic_mosque)
            .setOngoing(true)
            .build()
        val type = if (Build.VERSION.SDK_INT >= 29) ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK else 0
        ServiceCompat.startForeground(this, NOTIF_ID, notif, type)
        player?.release()
        player = null
        if (uri != null) {
            val playable = runCatching {
                contentResolver.openInputStream(uri)?.close()
                true
            }.getOrDefault(false)
            if (playable) {
                player = ExoPlayer.Builder(this).build().also { exo ->
                    exo.setMediaItem(MediaItem.fromUri(uri))
                    exo.prepare()
                    exo.play()
                }
            } else {
                stopSelf()
            }
        } else {
            stopSelf()
        }
        return START_NOT_STICKY
    }

    override fun onDestroy() {
        player?.release()
        player = null
        super.onDestroy()
    }

    companion object {
        private const val CHANNEL = "adhan"
        private const val NOTIF_ID = 101
        private const val EXTRA_URI = "uri"
        private const val EXTRA_TITLE = "title"

        fun start(ctx: Context, uri: String?, title: String) {
            val i = Intent(ctx, AdhanService::class.java).putExtra(EXTRA_TITLE, title)
            if (uri != null) i.putExtra(EXTRA_URI, uri)
            ContextCompat.startForegroundService(ctx, i)
        }

        fun stop(ctx: Context) {
            ctx.stopService(Intent(ctx, AdhanService::class.java))
        }
    }
}
