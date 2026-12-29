package ir.anytool.app.core

/**
 * پل JNI به هستهٔ Rust AnyTool.
 *
 * کتابخانهٔ `libanytool.so` باید پیش از ساخت اندروید با cargo-ndk ساخته و در
 * `app/src/main/jniLibs` قرار گیرد (CI همین کار را انجام می‌دهد):
 *
 * ```sh
 * cargo ndk -t arm64-v8a -t armeabi-v7a -o app/src/main/jniLibs \
 *     build --release -p anytool-jni
 * ```
 */
object Native {
    init {
        System.loadLibrary("anytool")
    }

    /** اجرای یک درخواست JSON و بازگشت پاسخ JSON (همان API وب). */
    external fun handle(request: String): String
}
