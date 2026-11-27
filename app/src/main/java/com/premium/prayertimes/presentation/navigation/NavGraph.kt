package com.premium.prayertimes.presentation.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.navigation.compose.*
import com.premium.prayertimes.presentation.screens.*

object Routes {
    const val HOME = "home"; const val QIBLA = "qibla"; const val QURAN = "quran"
    const val AZKAR = "azkar"; const val CAL = "calendar"; const val SETTINGS = "settings"
}

@Composable
fun PrayerNav() {
    val nav = rememberNavController()
    var route by remember { mutableStateOf(Routes.HOME) }
    Scaffold(
        bottomBar = {
            NavigationBar {
                listOf(
                    Routes.HOME to ("الرئيسية" to Icons.Default.Home),
                    Routes.QIBLA to ("القبلة" to Icons.Default.Explore),
                    Routes.QURAN to ("القرآن" to Icons.Default.MenuBook),
                    Routes.AZKAR to ("الأذكار" to Icons.Default.Spa),
                    Routes.CAL to ("التقويم" to Icons.Default.CalendarMonth),
                    Routes.SETTINGS to ("الإعدادات" to Icons.Default.Settings),
                ).forEach { (r, pair) ->
                    NavigationBarItem(
                        selected = route == r, onClick = { route = r; nav.navigate(r) },
                        icon = { Icon(pair.second, null) }, label = { Text(pair.first) },
                    )
                }
            }
        },
    ) { pad ->
        NavHost(nav, Routes.HOME, Modifier.padding(pad)) {
            composable(Routes.HOME) { DashboardScreen(nav) }
            composable(Routes.QIBLA) { QiblaScreen() }
            composable(Routes.QURAN) { QuranScreen() }
            composable(Routes.AZKAR) { AzkarScreen() }
            composable(Routes.CAL) { CalendarScreen() }
            composable(Routes.SETTINGS) { SettingsHub(nav) }
        }
    }
}
