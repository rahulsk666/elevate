import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BrandLogo } from "@/components/BrandLogo";

type AuthScreenProps = {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthScreen({
  title,
  description,
  children,
  footer,
}: AuthScreenProps) {
  return (
    <div className="flex w-full flex-col items-center gap-8">
      <BrandLogo size="md" />
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-center">{title}</CardTitle>
          {description ? (
            <CardDescription className="text-center">
              {description}
            </CardDescription>
          ) : null}
        </CardHeader>
        <CardContent className="flex flex-col gap-4">{children}</CardContent>
        <CardFooter className="flex-col items-stretch gap-3">
          {footer}
          <div className="text-xs w-full">
            <div className="float-end">
              <span>Powered by</span>
              <span className="font-fredoka text-sm text-primary">
                {" "}
                Picominds
              </span>
            </div>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
