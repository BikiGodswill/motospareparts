import AuthForm from "@/components/admin/AuthForm";

export default async function Login({ searchParams }) {
  const { error } = await searchParams;
  const notice = { "no-access": "This account has no admin access.", link: "That link is invalid or has expired." }[error];
  return <AuthForm mode="login" notice={notice} />;
}
