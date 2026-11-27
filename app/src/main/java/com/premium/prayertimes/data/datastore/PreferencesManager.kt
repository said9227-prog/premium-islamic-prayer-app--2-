package com.premium.prayertimes.data.datastore

import android.content.Context
import androidx.datastore.preferences.core.*
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map

private val Context.ds by preferencesDataStore("settings")

class PreferencesManager(private val ctx: Context) {
    companion object {
        val METHOD = stringPreferencesKey("method")
        val ASR = stringPreferencesKey("asr")
        val FAJR_ANGLE = doublePreferencesKey("fajr_angle")
        val ISHA_ANGLE = doublePreferencesKey("isha_angle")
        val ADJ_PREFIX = "adj_"
        val HIJRI_ADJ = intPreferencesKey("hijri_adj")
        val LANG = stringPreferencesKey("lang")
        val DARK = booleanPreferencesKey("dark")
        val AUTO_SYNC = booleanPreferencesKey("auto_sync")
    }

    suspend fun <T> get(key: Preferences.Key<T>, def: T): T =
        ctx.ds.data.map { it[key] ?: def }.first()

    suspend fun <T> set(key: Preferences.Key<T>, v: T) {
        ctx.ds.edit { it[key] = v }
    }

    suspend fun getAdjust(prayer: String): Int =
        ctx.ds.data.map { it[intPreferencesKey(ADJ_PREFIX + prayer)] ?: 0 }.first()

    suspend fun setAdjust(prayer: String, min: Int) {
        ctx.ds.edit { it[intPreferencesKey(ADJ_PREFIX + prayer)] = min }
    }
}
