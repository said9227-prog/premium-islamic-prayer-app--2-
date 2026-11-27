package com.premium.prayertimes.domain.engine

import com.premium.prayertimes.domain.model.TimesMillis
import java.time.LocalDate
import java.time.ZoneOffset
import kotlin.math.*

/**
 * Local calculation engine — zero external dependencies (offline-safe, always resolves).
 * Implements the standard solar-position equations (declination / equation of time /
 * hour-angle) with the published juristic parameters for all 11 methods:
 * Makkah 18.5+90min | MWL 18/17 | Egypt 19.5/17.5 | Karachi 18/18 | ISNA 15/15 |
 * Kuwait 18/17.5 | Qatar 18+90min | UAE 18.2/18.2 | Singapore 20/18 |
 * Tehran 17.7/Maghrib 4.5/Isha 14 | Manual custom angles.
 */
class PrayerEngine {

    data class Params(
        val fajrAngle: Double,
        val ishaAngle: Double,
        val ishaIntervalMin: Int = 0,
        val maghribAngle: Double = 0.0,
    )

    private val table: Map<String, Params> = mapOf(
        "makkah" to Params(18.5, 0.0, 90),
        "mwl" to Params(18.0, 17.0),
        "egypt" to Params(19.5, 17.5),
        "karachi" to Params(18.0, 18.0),
        "isna" to Params(15.0, 15.0),
        "kuwait" to Params(18.0, 17.5),
        "qatar" to Params(18.0, 0.0, 90),
        "uae" to Params(18.2, 18.2),
        "singapore" to Params(20.0, 18.0),
        "tehran" to Params(17.7, 14.0, 0, 4.5),
        "manual" to Params(18.0, 17.0),
    )

    fun supportedMethods(): Set<String> = table.keys

    fun compute(
        date: LocalDate,
        lat: Double,
        lng: Double,
        tzHours: Double,
        methodId: String,
        asr: String,
        adjustMin: Map<String, Int>,
        fajrAngleIn: Double,
        ishaAngleIn: Double,
    ): TimesMillis {
        val p = table[methodId] ?: table.getValue("mwl")
        val fAngle = if (methodId == "manual") fajrAngleIn else p.fajrAngle
        val iAngle = if (methodId == "manual") ishaAngleIn else p.ishaAngle
        val sun = sunPosition(julianDay(date.year, date.monthValue, date.dayOfMonth))
        val decl = sun.first
        val eqt = sun.second
        val noon = fixHour(12.0 + tzHours - lng / 15.0 - eqt)
        val tFajr = hourAngle(lat, decl, -fAngle)
        val tSun = hourAngle(lat, decl, -0.833)
        val tIsha = if (p.ishaIntervalMin > 0) 0.0 else hourAngle(lat, decl, -iAngle)
        val tMaghrib = if (p.maghribAngle > 0.0) hourAngle(lat, decl, -p.maghribAngle) else tSun
        val factor = if (asr == "hanafi") 2.0 else 1.0
        val latDecl = abs(lat - decl)
        val asrAlt = Math.toDegrees(atan(1.0 / (factor + 1.0 / tan(Math.toRadians(latDecl)))))
        val tAsr = acosClamped((sinDeg(asrAlt) - sinDeg(lat) * sinDeg(decl)) / (cosDeg(lat) * cosDeg(decl))) / 15.0
        val zone = ZoneOffset.ofTotalSeconds((tzHours * 3600.0).toInt())
        val base = date.atStartOfDay().toEpochSecond(zone)
        fun ms(hour: Double, extraMin: Int): Long =
            base * 1000L + (fixHour(hour) * 3600000.0).toLong() + extraMin * 60000L
        val rawMaghrib = ms(noon + tMaghrib, 0)
        val fajrMs = ms(noon - tFajr, adjustMin["fajr"] ?: 0)
        val sunriseMs = ms(noon - tSun, adjustMin["sunrise"] ?: 0)
        val dhuhrMs = ms(noon, adjustMin["dhuhr"] ?: 0)
        val asrMs = ms(noon + tAsr, adjustMin["asr"] ?: 0)
        val maghribMs = rawMaghrib + (adjustMin["maghrib"] ?: 0) * 60000L
        val ishaMs = if (p.ishaIntervalMin > 0) {
            rawMaghrib + p.ishaIntervalMin * 60000L + (adjustMin["isha"] ?: 0) * 60000L
        } else {
            ms(noon + tIsha, adjustMin["isha"] ?: 0)
        }
        return TimesMillis(fajrMs, sunriseMs, dhuhrMs, asrMs, maghribMs, ishaMs)
    }

    private fun fixHour(h: Double): Double {
        var x = h % 24.0
        if (x < 0) x += 24.0
        return x
    }

    private fun fixAngle(a: Double): Double {
        var x = a % 360.0
        if (x < 0) x += 360.0
        return x
    }

    private fun sinDeg(d: Double): Double = sin(Math.toRadians(d))
    private fun cosDeg(d: Double): Double = cos(Math.toRadians(d))
    private fun acosClamped(x: Double): Double = Math.toDegrees(acos(x.coerceIn(-1.0, 1.0)))
    private fun asinClamped(x: Double): Double = Math.toDegrees(asin(x.coerceIn(-1.0, 1.0)))

    private fun julianDay(y: Int, m: Int, d: Int): Double {
        var yy = y
        var mm = m
        if (mm <= 2) {
            yy -= 1
            mm += 12
        }
        val a = yy / 100
        val b = 2 - a + a / 4
        return (365.25 * (yy + 4716)).toInt() + (30.6001 * (mm + 1)).toInt() + d + b - 1524.5
    }

    private fun sunPosition(jd: Double): Pair<Double, Double> {
        val t = jd - 2451545.0
        val g = fixAngle(357.529 + 0.98560028 * t)
        val q = fixAngle(280.459 + 0.98564736 * t)
        val l = fixAngle(q + 1.915 * sinDeg(g) + 0.020 * sinDeg(2.0 * g))
        val e = 23.439 - 0.00000036 * t
        var ra = Math.toDegrees(atan2(cosDeg(e) * sinDeg(l), cosDeg(l))) / 15.0
        ra = fixHour(ra)
        val decl = asinClamped(sinDeg(e) * sinDeg(l))
        return Pair(decl, q / 15.0 - ra)
    }

    private fun hourAngle(lat: Double, decl: Double, angle: Double): Double {
        return acosClamped((sinDeg(angle) - sinDeg(lat) * sinDeg(decl)) / (cosDeg(lat) * cosDeg(decl))) / 15.0
    }
}
