import { createUser } from "@/lib/appwrite";
import useAuthStore from "@/store/auth";
import { Link } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import CustomButtom from "../../components/CustomButton";
import CustomInput from "../../components/CustomInput";

export default function SignUp() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState({ name: "", email: "", password: "" });

  const { fetchUser } = useAuthStore();

  async function handleSubmit() {
    let hasError = false;
    const newError = { name: "", email: "", password: "" };

    if (form.name.trim().length < 3) {
      newError.name = "Name must be at least 3 characters long";
      hasError = true;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      newError.email = "Please enter a valid email address";
      hasError = true;
    }

    if (form.password.length < 8) {
      newError.password = "Password must be at least 8 characters long";
      hasError = true;
    }

    setError(newError);

    if (hasError) return;

    setIsSubmitting(true);
    try {
      await createUser(form);
      await fetchUser();
    } catch (error) {
      console.error("error signing up:", error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View className="flex-1 gap-8 p-5 bg-white">
      <View>
        <CustomInput
          placeholder="Enter your full name"
          label="Full Name"
          value={form.name}
          onChangeText={(enteredName) => {
            setForm((prev) => ({ ...prev, name: enteredName }));
            if (error.name) setError((prev) => ({ ...prev, name: "" }));
          }}
          autoCapitalize="words"
        />
        {error.name ? (
          <Text className="mt-1 text-sm text-red-500">{error.name}</Text>
        ) : null}
      </View>

      <View>
        <CustomInput
          placeholder="Enter your email"
          label="Email"
          value={form.email}
          onChangeText={(enteredEmail) => {
            setForm((prev) => ({ ...prev, email: enteredEmail }));
            if (error.email) setError((prev) => ({ ...prev, email: "" }));
          }}
          keyboardType="email-address"
        />
        {error.email ? (
          <Text className="mt-1 text-sm text-red-500">{error.email}</Text>
        ) : null}
      </View>

      <View>
        <CustomInput
          placeholder="Enter your password"
          label="Password"
          value={form.password}
          onChangeText={(enteredPassword) => {
            setForm((prev) => ({ ...prev, password: enteredPassword }));
            if (error.password) setError((prev) => ({ ...prev, password: "" }));
          }}
          secureTextEntry={true}
        />
        {error.password ? (
          <Text className="mt-1 text-sm text-red-500">{error.password}</Text>
        ) : null}
      </View>

      <CustomButtom
        title="Sign Up"
        isLoading={isSubmitting}
        disabled={
          !form.name.trim() || !form.email.trim() || !form.password.trim()
        }
        onPress={handleSubmit}
      />

      <View className="items-center mt-4">
        <Text className="text-gray-500">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-primary">
            Sign In{" "}
          </Link>
        </Text>
      </View>
    </View>
  );
}
