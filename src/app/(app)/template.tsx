import { FadeIn } from "@/components/motion";

// A template re-mounts on every navigation, so each page fades in smoothly.
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return (
    <FadeIn y={10} className="flex flex-col">
      {children}
    </FadeIn>
  );
}
