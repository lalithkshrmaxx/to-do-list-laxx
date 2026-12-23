package com.mudichu.todo;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

public class MudichuWidgetProvider extends AppWidgetProvider {

    public static final String PREFS_NAME = "mudichu_widget";
    public static final String KEY_PAYLOAD = "payload";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId);
        }
    }

    public static void refreshAll(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, MudichuWidgetProvider.class));
        if (ids != null && ids.length > 0) {
            for (int id : ids) {
                updateAppWidget(context, mgr, id);
            }
        }
    }

    private static void updateAppWidget(Context context, AppWidgetManager mgr, int widgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.mudichu_widget);

        Intent launch = new Intent(context, MainActivity.class);
        launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(
                context,
                0,
                launch,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, pi);

        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String raw = prefs.getString(KEY_PAYLOAD, "{}");

        int[] itemViewIds = new int[] {
                R.id.widget_item_1,
                R.id.widget_item_2,
                R.id.widget_item_3,
                R.id.widget_item_4
        };

        try {
            JSONObject obj = new JSONObject(raw);
            int pendingCount = obj.optInt("pendingCount", 0);
            JSONArray items = obj.optJSONArray("items");

            views.setTextViewText(R.id.widget_count, pendingCount + " left");

            if (items == null || items.length() == 0) {
                views.setViewVisibility(R.id.widget_empty, View.VISIBLE);
                for (int id : itemViewIds) {
                    views.setViewVisibility(id, View.GONE);
                }
            } else {
                views.setViewVisibility(R.id.widget_empty, View.GONE);
                for (int i = 0; i < itemViewIds.length; i++) {
                    if (i < items.length()) {
                        JSONObject item = items.optJSONObject(i);
                        String title = item != null ? item.optString("title", "") : "";
                        views.setTextViewText(itemViewIds[i], "• " + title);
                        views.setViewVisibility(itemViewIds[i], View.VISIBLE);
                    } else {
                        views.setViewVisibility(itemViewIds[i], View.GONE);
                    }
                }
            }
        } catch (Exception e) {
            views.setTextViewText(R.id.widget_count, "0 left");
            views.setViewVisibility(R.id.widget_empty, View.VISIBLE);
            for (int id : itemViewIds) {
                views.setViewVisibility(id, View.GONE);
            }
        }

        mgr.updateAppWidget(widgetId, views);
    }
}
