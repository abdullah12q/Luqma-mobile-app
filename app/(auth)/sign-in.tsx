import { signIn } from "@/lib/appwrite";
import useAuthStore from "@/store/auth";
import { Link } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import CustomButtom from "../../components/CustomButton";
import CustomInput from "../../components/CustomInput";

export default function SignIn() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(false);

  const { fetchUser } = useAuthStore();

  async function handleSubmit() {
    setIsSubmitting(true);

    try {
      await signIn(form);
      await fetchUser();
    } catch (error) {
      setError(true);
      console.error("error signing in:", error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View className="flex-1 gap-10 p-5 bg-white">
      <CustomInput
        placeholder="Enter your email"
        label="Email"
        value={form.email}
        onChangeText={(enteredEmail) => {
          setForm((prev) => ({ ...prev, email: enteredEmail }));
          setError(false);
        }}
        keyboardType="email-address"
      />

      <CustomInput
        placeholder="Enter your password"
        label="Password"
        value={form.password}
        onChangeText={(enteredPassword) => {
          setForm((prev) => ({ ...prev, password: enteredPassword }));
          setError(false);
        }}
        secureTextEntry={true}
      />

      <View>
        {error && (
          <Text className="mb-2 ml-3 text-red-500">
            Invalid email or password
          </Text>
        )}

        <CustomButtom
          title="Sign In"
          isLoading={isSubmitting}
          disabled={!form.email.trim() || !form.password.trim()}
          onPress={handleSubmit}
        />
      </View>

      <View className="items-center">
        <Text className="text-gray-500">
          Don&apos;t have an account?{" "}
          <Link href="/sign-up" className="text-primary">
            Sign Up{" "}
          </Link>
        </Text>
      </View>
    </View>
  );
}
