package com.premium.prayertimes.di

import android.content.Context
import androidx.room.Room
import com.premium.prayertimes.data.datastore.PreferencesManager
import com.premium.prayertimes.data.local.AppDatabase
import com.premium.prayertimes.data.repo.PrayerRepository
import com.premium.prayertimes.domain.engine.PrayerEngine
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object AppModule {
    @Provides @Singleton
    fun db(@ApplicationContext c: Context): AppDatabase =
        Room.databaseBuilder(c, AppDatabase::class.java, "prayer.db").fallbackToDestructiveMigration().build()

    @Provides @Singleton
    fun prefs(@ApplicationContext c: Context) = PreferencesManager(c)

    @Provides @Singleton
    fun engine() = PrayerEngine()

    @Provides @Singleton
    fun repo(db: AppDatabase, prefs: PreferencesManager, engine: PrayerEngine) =
        PrayerRepository(db, prefs, engine)
}
