package ir.anytool.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import ir.anytool.app.MainActivity
import ir.anytool.app.R
import ir.anytool.app.model.Api
import ir.anytool.app.model.DayCell
import ir.anytool.app.ui.Util

/**
 * ویجتِ «تقویمِ امروز» — تاریخِ جاری در سه تقویم روی صفحهٔ اصلی.
 * با هر نیم‌ساعت تازه می‌شود؛ زبان و تنظیمِ قمری را از تنظیماتِ برنامه می‌خواند.
 */
class DateWidget : AppWidgetProvider() {

    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        val prefs = context.getSharedPreferences("anytool", Context.MODE_PRIVATE)
        val lang = prefs.getString("lang", "fa") ?: "fa"
        val hijriOffset = prefs.getInt("hijri_offset", 0)
        val today = Api.today(hijriOffset) ?: return

        val weekday = if (lang == "fa") Util.WEEKDAYS_FA[today.weekday] else Util.WEEKDAYS_EN[today.weekday]
        val jMonth = Util.JALALI_MONTHS_FA[today.jm - 1]
        val jalali = "${Util.num(lang, today.jd)} $jMonth ${Util.num(lang, today.jy)}"
        val gMonth = if (lang == "fa") Util.GREG_MONTHS_FA[today.gm - 1] else Util.GREG_MONTHS_EN[today.gm - 1]
        val greg = "${Util.num(lang, today.gd)} $gMonth ${Util.num(lang, today.gy)}"
        val hMonth = if (lang == "fa") Util.HIJRI_MONTHS_FA[today.hm - 1] else Util.HIJRI_MONTHS_EN[today.hm - 1]
        val hijri = "${Util.num(lang, today.hd)} $hMonth ${Util.num(lang, today.hy)}"

        // مناسبتِ روز (اگر باشد)
        val occ = today.occ.firstOrNull()?.let { if (lang == "fa") it.fa else it.en } ?: ""

        val openApp = PendingIntent.getActivity(
            context, 0, Intent(context, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        for (id in ids) {
            val views = RemoteViews(context.packageName, R.layout.widget_date)
            views.setTextViewText(R.id.widget_weekday, weekday)
            views.setTextViewText(R.id.widget_jalali, jalali)
            views.setTextViewText(R.id.widget_greg, greg)
            views.setTextViewText(R.id.widget_hijri, hijri)
            views.setTextViewText(R.id.widget_occ, occ)
            if (occ.isEmpty()) views.setViewVisibility(R.id.widget_occ, android.view.View.GONE)
            else views.setViewVisibility(R.id.widget_occ, android.view.View.VISIBLE)
            views.setOnClickPendingIntent(R.id.widget_root, openApp)
            manager.updateAppWidget(id, views)
        }
    }
}
