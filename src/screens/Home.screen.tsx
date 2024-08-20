import { View } from "react-native";
import { MapComponent } from "../components/ios/Map.component";
import { FC, useEffect } from "react";
import DeviceInfo from "react-native-device-info";
import { useMutation } from "@tanstack/react-query";
import { UserInfo } from "../business/DTO/user/user.dto";
import { AuthService } from "../services/Auth.service";


export const HomeScreen: FC = (props) => {
    const userAuth = useMutation({ mutationFn: (newUser: UserInfo) => AuthService.authenticate(newUser) });

    // store user info
    useEffect(() => {
        (async () => {
            try {
                let deviceId = await DeviceInfo.getUniqueId(); // FIXME: BEWARE ANDROID
                await userAuth.mutateAsync({ deviceId: deviceId, os: "ios" });
            } catch (e) {
                if ((e as Error).message === "Device check is only available for physical devices") {
                    let deviceId = "DEVELOPMENT-DEVICE";
                    await userAuth.mutateAsync({ deviceId: deviceId, os: "ios" });
                }
            }
        })();
    }, []);

    return (
        <View>
            <MapComponent />
        </View>
    );
};