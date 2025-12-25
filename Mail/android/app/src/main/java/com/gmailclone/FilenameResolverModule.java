package com.gmailclone;

import android.content.ContentResolver;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

public class FilenameResolverModule extends ReactContextBaseJavaModule {

    private final ReactApplicationContext reactContext;

    public FilenameResolverModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
    }

    @NonNull
    @Override
    public String getName() {
        return "FilenameResolver";
    }

    @ReactMethod
    public void getDisplayName(String uriString, Promise promise) {
        try {
            Uri uri = Uri.parse(uriString);
            ContentResolver cr = reactContext.getContentResolver();
            String result = null;
            Cursor cursor = cr.query(uri, null, null, null, null);
            if (cursor != null) {
                try {
                    if (cursor.moveToFirst()) {
                        int nameIndex = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                        if (nameIndex != -1) {
                            result = cursor.getString(nameIndex);
                        }
                    }
                } finally {
                    cursor.close();
                }
            }
            if (result == null) {
                promise.reject("ENOFILE", "DISPLAY_NAME not available for URI: " + uriString);
            } else {
                promise.resolve(result);
            }
        } catch (Exception e) {
            promise.reject("EERROR", e);
        }
    }
}
