package com.premium.prayertimes.data.local

import androidx.room.*

@Entity(tableName = "cities")
data class CityEntity(
    @PrimaryKey val id: String,
    val nameAr: String, val nameEn: String,
    val countryAr: String, val countryEn: String,
    val lat: Double, val lng: Double, val tz: Double,
    val methodId: String, val isFavorite: Boolean = false,
    val isSelected: Boolean = false,
)

@Entity(tableName = "prayer_times")
data class PrayerTimesEntity(
    @PrimaryKey val dateKey: String,
    val fajr: Long, val sunrise: Long, val dhuhr: Long,
    val asr: Long, val maghrib: Long, val isha: Long,
    val source: String, val updatedAt: Long,
)

@Entity(tableName = "adhan_settings")
data class AdhanSettingsEntity(
    @PrimaryKey val id: Int = 1,
    val fajrMode: String = "adhan", val dhuhrMode: String = "adhan",
    val asrMode: String = "adhan", val maghribMode: String = "adhan",
    val ishaMode: String = "adhan",
    val unifiedUri: String? = null, val fajrUri: String? = null,
    val unifiedName: String? = null, val fajrName: String? = null,
    val useSeparateFajr: Boolean = false,
    val volume: Float = 0.9f, val vibrate: Boolean = true,
    val preAlertMin: Int = 0, val enabled: Boolean = true,
)

@Entity(tableName = "bookmarks")
data class BookmarkEntity(@PrimaryKey val surah: Int, val ayah: Int = 0)

@Entity(tableName = "azkar_progress")
data class AzkarProgressEntity(@PrimaryKey val zikrId: String, val done: Int)

@Dao
interface PrayerDao {
    @Query("SELECT * FROM cities WHERE isSelected = 1 LIMIT 1") suspend fun selectedCity(): CityEntity?
    @Query("SELECT * FROM cities ORDER BY isFavorite DESC") suspend fun cities(): List<CityEntity>
    @Insert(onConflict = OnConflictStrategy.REPLACE) suspend fun upsertCity(c: CityEntity)
    @Query("SELECT * FROM prayer_times WHERE dateKey = :k LIMIT 1") suspend fun times(k: String): PrayerTimesEntity?
    @Insert(onConflict = OnConflictStrategy.REPLACE) suspend fun saveTimes(t: PrayerTimesEntity)
    @Query("SELECT * FROM adhan_settings WHERE id = 1") suspend fun adhan(): AdhanSettingsEntity?
    @Insert(onConflict = OnConflictStrategy.REPLACE) suspend fun saveAdhan(a: AdhanSettingsEntity)
    @Query("SELECT * FROM bookmarks") suspend fun bookmarks(): List<BookmarkEntity>
    @Insert(onConflict = OnConflictStrategy.REPLACE) suspend fun bookmark(b: BookmarkEntity)
    @Query("SELECT * FROM azkar_progress") suspend fun progress(): List<AzkarProgressEntity>
    @Insert(onConflict = OnConflictStrategy.REPLACE) suspend fun saveProgress(p: AzkarProgressEntity)
}

@Database(entities = [CityEntity::class, PrayerTimesEntity::class, AdhanSettingsEntity::class, BookmarkEntity::class, AzkarProgressEntity::class], version = 1, exportSchema = false)
abstract class AppDatabase : RoomDatabase() {
    abstract fun dao(): PrayerDao
}
