package com.premium.prayertimes.location

import android.annotation.SuppressLint
import android.content.Context
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import com.google.android.gms.tasks.CancellationTokenSource
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.tasks.await
import javax.inject.Inject
import javax.inject.Singleton

/** One-shot GPS fix only — never continuous tracking (battery-safe). */
@Singleton
class LocationManager @Inject constructor(@ApplicationContext private val ctx: Context) {
    @SuppressLint("MissingPermission")
    suspend fun currentFix(): Pair<Double, Double>? = try {
        val client = LocationServices.getFusedLocationProviderClient(ctx)
        val loc = client.getCurrentLocation(Priority.PRIORITY_BALANCED_POWER_ACCURACY, CancellationTokenSource().token).await()
        if (loc != null) loc.latitude to loc.longitude else null
    } catch (_: Exception) { null }
}
