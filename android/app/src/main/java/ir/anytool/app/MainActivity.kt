package ir.anytool.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.remember
import ir.anytool.app.ui.AnyToolApp
import ir.anytool.app.ui.AnyToolTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            AnyToolTheme {
                AnyToolApp(settings = remember { AppSettings(applicationContext) })
            }
        }
    }
}
