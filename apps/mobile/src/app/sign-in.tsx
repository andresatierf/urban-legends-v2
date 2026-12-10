import { isClerkAPIResponseError, useSignIn, useSignUp } from "@clerk/expo";
import { m } from "@urban-legends/i18n";
import { type ReactNode, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

type Step = { kind: "email" } | { kind: "code"; flow: "signIn" | "signUp"; emailAddress: string };

// Clerk's email-code errors come back as `{ error }`, not thrown; a throw (network,
// a missing resource) is folded into the same shape.
async function attempt(call: () => Promise<{ error: unknown }>): Promise<unknown> {
  try {
    return (await call()).error ?? null;
  } catch (error) {
    return error;
  }
}

function isUnknownEmail(error: unknown): boolean {
  return isClerkAPIResponseError(error) && error.errors[0]?.code === "form_identifier_not_found";
}

// Email code only, for sign-in and sign-up alike: an unknown email becomes a
// sign-up. Once a flow finalizes, Clerk reports the session and the root guards
// move on to (app); nothing here navigates.
export default function SignIn() {
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const [step, setStep] = useState<Step>({ kind: "email" });
  const [emailAddress, setEmailAddress] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function run(action: () => Promise<boolean>) {
    setBusy(true);
    setFailed(false);
    const ok = await action();
    setFailed(!ok);
    setBusy(false);
  }

  const sendSignUpCode = async (email: string) =>
    (await attempt(() => signUp.create({ emailAddress: email }))) ??
    (await attempt(() => signUp.verifications.sendEmailCode()));

  const sendCode = () =>
    run(async () => {
      const email = emailAddress.trim();
      const signInError = await attempt(() => signIn.emailCode.sendCode({ emailAddress: email }));
      if (signInError === null) {
        setStep({ kind: "code", flow: "signIn", emailAddress: email });
        return true;
      }
      if (!isUnknownEmail(signInError)) return false;

      if ((await sendSignUpCode(email)) !== null) return false;
      setStep({ kind: "code", flow: "signUp", emailAddress: email });
      return true;
    });

  const verifyCode = (flow: "signIn" | "signUp") =>
    run(async () => {
      const error =
        flow === "signIn"
          ? ((await attempt(() => signIn.emailCode.verifyCode({ code: code.trim() }))) ??
            (await attempt(() => signIn.finalize())))
          : ((await attempt(() => signUp.verifications.verifyEmailCode({ code: code.trim() }))) ??
            (await attempt(() => signUp.finalize())));
      return error === null;
    });

  const useAnotherEmail = () => {
    setStep({ kind: "email" });
    setCode("");
    setFailed(false);
  };

  return (
    <View className="flex-1 justify-center gap-4 bg-background p-6">
      <Text
        accessibilityRole="header"
        className="font-sans text-heading font-semibold text-foreground"
      >
        {m["session.signInTitle"]()}
      </Text>

      {step.kind === "email" ? (
        <EmailStep
          emailAddress={emailAddress}
          onChange={setEmailAddress}
          onSubmit={sendCode}
          busy={busy}
        />
      ) : (
        <CodeStep
          emailAddress={step.emailAddress}
          code={code}
          onChange={setCode}
          onSubmit={() => verifyCode(step.flow)}
          onUseAnotherEmail={useAnotherEmail}
          busy={busy}
        />
      )}

      {failed && (
        <Text accessibilityLiveRegion="polite" className="font-sans font-regular text-destructive">
          {m["session.signInFailed"]()}
        </Text>
      )}
    </View>
  );
}

function EmailStep({
  emailAddress,
  onChange,
  onSubmit,
  busy,
}: {
  emailAddress: string;
  onChange: (emailAddress: string) => void;
  onSubmit: () => void;
  busy: boolean;
}) {
  return (
    <>
      <Field label={m["session.emailLabel"]()}>
        <TextInput
          accessibilityLabel={m["session.emailLabel"]()}
          value={emailAddress}
          onChangeText={onChange}
          onSubmitEditing={onSubmit}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          editable={!busy}
          className="rounded-lg border border-input bg-background px-3 py-2 font-sans font-regular text-foreground"
        />
      </Field>
      <Button
        label={m["session.sendCode"]()}
        onPress={onSubmit}
        disabled={busy || emailAddress.trim() === ""}
      />
    </>
  );
}

function CodeStep({
  emailAddress,
  code,
  onChange,
  onSubmit,
  onUseAnotherEmail,
  busy,
}: {
  emailAddress: string;
  code: string;
  onChange: (code: string) => void;
  onSubmit: () => void;
  onUseAnotherEmail: () => void;
  busy: boolean;
}) {
  return (
    <>
      <Text className="font-sans font-regular text-muted-foreground">
        {m["session.codeSentTo"]({ email: emailAddress })}
      </Text>
      <Field label={m["session.codeLabel"]()}>
        <TextInput
          accessibilityLabel={m["session.codeLabel"]()}
          value={code}
          onChangeText={onChange}
          onSubmitEditing={onSubmit}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="one-time-code"
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          editable={!busy}
          className="rounded-lg border border-input bg-background px-3 py-2 font-sans font-regular text-foreground"
        />
      </Field>
      <Button
        label={m["session.verifyCode"]()}
        onPress={onSubmit}
        disabled={busy || code.trim() === ""}
      />
      <Pressable
        accessibilityRole="button"
        onPress={onUseAnotherEmail}
        disabled={busy}
        className="items-center py-2"
      >
        <Text className="font-sans font-regular text-primary">
          {m["session.useAnotherEmail"]()}
        </Text>
      </Pressable>
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-1">
      <Text className="font-sans font-semibold text-foreground">{label}</Text>
      {children}
    </View>
  );
}

function Button({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      className={`items-center rounded-lg bg-primary px-4 py-3 ${disabled ? "opacity-50" : ""}`}
    >
      <Text className="font-sans font-semibold text-primary-foreground">{label}</Text>
    </Pressable>
  );
}
