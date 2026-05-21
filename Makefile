APP_DIR := czalo_app

.PHONY: run run-device run-emulator clean build-apk

# Debug với hot reload (emulator)
run:
	cd $(APP_DIR) && flutter run --hot -d emulator-5554

# Debug với hot reload (chọn device thủ công)
run-device:
	cd $(APP_DIR) && flutter run --hot

# Chạy trên emulator cụ thể
run-emulator:
	cd $(APP_DIR) && flutter run --hot -d emulator-5554

# Build APK release
build-apk:
	cd $(APP_DIR) && flutter build apk --release

# Dọn build cache
clean:
	cd $(APP_DIR) && flutter clean && flutter pub get
