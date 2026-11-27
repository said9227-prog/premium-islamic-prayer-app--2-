package com.premium.prayertimes.domain.engine

import kotlin.math.*

object QiblaEngine {
    private const val KAABA_LAT = 21.422487
    private const val KAABA_LNG = 39.826206

    /** True-north qibla bearing from WGS84 coordinates. */
    fun bearing(lat: Double, lng: Double): Double {
        val dLng = Math.toRadians(KAABA_LNG - lng)
        val la1 = Math.toRadians(lat)
        val la2 = Math.toRadians(KAABA_LAT)
        val y = sin(dLng)
        val x = cos(la1) * tan(la2) - sin(la1) * cos(dLng)
        return (Math.toDegrees(atan2(y, x)) + 360) % 360
    }

    fun distanceKm(lat: Double, lng: Double): Double {
        val r = 6371.0
        val dLa = Math.toRadians(KAABA_LAT - lat)
        val dLn = Math.toRadians(KAABA_LNG - lng)
        val a = sin(dLa / 2).pow(2) + cos(Math.toRadians(lat)) * cos(Math.toRadians(KAABA_LAT)) * sin(dLn / 2).pow(2)
        return 2 * r * asin(sqrt(a))
    }
}

object HijriEngine {
    // Civil (Kuwaiti algorithm) Hijri date. Note: may differ ±1 from moon-sighting.
    fun toHijri(y: Int, m: Int, d: Int): Triple<Int, Int, Int> {
        var yy = y; var mm = m
        if (mm < 3) { yy -= 1; mm += 12 }
        val a = yy / 100; val b = 2 - a + a / 4
        val jd = (365.25 * (yy + 4716)).toInt() + (30.6001 * (mm + 1)).toInt() + d + b - 1524
        var l = jd - 1948440 + 10632
        val n = (l - 1) / 10631
        l -= 10631 * n; l += 354
        val j = ((10985 - l) / 5316) * ((50 * l) / 17719) + (l / 5670) * ((43 * l) / 15238)
        l -= ((30 - j) / 15) * ((17719 * j) / 50) + (j / 16) * ((15238 * j) / 43)
        l += 29
        val hm = (24 * l) / 709
        val hd = l - (709 * hm) / 24
        return Triple(30 * n + j - 30, hm, hd)
    }
}
