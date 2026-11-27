package com.premium.prayertimes.presentation.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.premium.prayertimes.data.datastore.PreferencesManager
import com.premium.prayertimes.data.repo.PrayerRepository
import com.premium.prayertimes.domain.model.DayPrayerTimes
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class PrayerViewModel @Inject constructor(
    private val repo: PrayerRepository,
    private val prefs: PreferencesManager,
) : ViewModel() {
    private val _day = MutableStateFlow<DayPrayerTimes?>(null)
    val day: StateFlow<DayPrayerTimes?> = _day.asStateFlow()

    /** 1-second ticker for countdown without recomposing heavy trees. */
    private val _tick = MutableStateFlow(System.currentTimeMillis())
    val tick: StateFlow<Long> = _tick.asStateFlow()

    init {
        viewModelScope.launch {
            repo.todayTimesFlow().collect { _day.value = it }
        }
        viewModelScope.launch {
            while (true) {
                kotlinx.coroutines.delay(1000)
                _tick.value = System.currentTimeMillis()
            }
        }
    }

    fun setMethod(id: String) = viewModelScope.launch {
        prefs.set(PreferencesManager.METHOD, id)
        repo.todayTimesFlow().collect { _day.value = it } // recalc + reschedule via observer
    }
}
