package com.mudichu.todo;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.speech.RecognizerIntent;
import androidx.activity.result.ActivityResult;
import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.fragment.app.FragmentActivity;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.Locale;
import java.util.concurrent.Executor;

@CapacitorPlugin(name = "MudichuBridge")
public class MudichuBridgePlugin extends Plugin {

    @PluginMethod
    public void updateWidget(PluginCall call) {
        String payloadJson = call.getString("payloadJson", "{}");
        Context ctx = getContext();
        ctx.getSharedPreferences(MudichuWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .putString(MudichuWidgetProvider.KEY_PAYLOAD, payloadJson)
                .apply();
        MudichuWidgetProvider.refreshAll(ctx);
        call.resolve();
    }

    @PluginMethod
    public void startVoiceInput(PluginCall call) {
        String prompt = call.getString("prompt", "Speak a task for Mudichu");
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, Locale.getDefault());
        intent.putExtra(RecognizerIntent.EXTRA_PROMPT, prompt);
        try {
            startActivityForResult(call, intent, "onVoiceResult");
        } catch (Exception e) {
            call.reject("Voice input is unavailable on this device", e);
        }
    }

    @ActivityCallback
    private void onVoiceResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        JSObject ret = new JSObject();
        if (result.getResultCode() == Activity.RESULT_OK && result.getData() != null) {
            ArrayList<String> matches = result.getData()
                    .getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            ret.put("text", (matches != null && !matches.isEmpty()) ? matches.get(0) : "");
        } else {
            ret.put("text", "");
        }
        call.resolve(ret);
    }

    @PluginMethod
    public void canAuthenticateBiometric(PluginCall call) {
        BiometricManager bm = BiometricManager.from(getContext());
        int status = bm.canAuthenticate(
                BiometricManager.Authenticators.BIOMETRIC_STRONG
                        | BiometricManager.Authenticators.BIOMETRIC_WEAK
        );
        JSObject ret = new JSObject();
        ret.put("available", status == BiometricManager.BIOMETRIC_SUCCESS);
        call.resolve(ret);
    }

    @PluginMethod
    public void authenticateBiometric(PluginCall call) {
        Activity activity = getActivity();
        if (!(activity instanceof FragmentActivity)) {
            call.reject("Biometric prompt requires FragmentActivity");
            return;
        }
        String title = call.getString("title", "Unlock Mudichu");
        String subtitle = call.getString("subtitle", "Verify your identity");

        activity.runOnUiThread(() -> {
            Executor executor = ContextCompat.getMainExecutor(activity);
            BiometricPrompt prompt = new BiometricPrompt(
                    (FragmentActivity) activity,
                    executor,
                    new BiometricPrompt.AuthenticationCallback() {
                        @Override
                        public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                            JSObject ret = new JSObject();
                            ret.put("authenticated", true);
                            call.resolve(ret);
                        }

                        @Override
                        public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) {
                            JSObject ret = new JSObject();
                            ret.put("authenticated", false);
                            call.resolve(ret);
                        }

                        @Override
                        public void onAuthenticationFailed() {
                            // Keep dialog open for retry
                        }
                    }
            );

            BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
                    .setTitle(title)
                    .setSubtitle(subtitle)
                    .setNegativeButtonText("Use PIN")
                    .setAllowedAuthenticators(
                            BiometricManager.Authenticators.BIOMETRIC_STRONG
                                    | BiometricManager.Authenticators.BIOMETRIC_WEAK
                    )
                    .build();

            prompt.authenticate(info);
        });
    }
}
