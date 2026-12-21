import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/apiError";

type QueryStateProps = {
  title: string;
  error?: unknown;
  fallback?: string;
  onRetry?: () => void;
};

type EmptyAction = {
  label: string;
  href?: string;
  onClick?: () => void;
};

export function QueryError({
  title,
  error,
  fallback,
  onRetry,
}: QueryStateProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {getApiErrorMessage(error, fallback)}
        </CardDescription>
      </CardHeader>
      {onRetry ? (
        <CardContent>
          <Button type="button" variant="outline" onClick={onRetry}>
            Retry
          </Button>
        </CardContent>
      ) : null}
    </Card>
  );
}

function EmptyActionButton({ action, variant }: { action: EmptyAction; variant?: "default" | "outline" }) {
  if (action.href) {
    return (
      <Button asChild variant={variant}>
        <Link to={action.href}>{action.label}</Link>
      </Button>
    );
  }

  return (
    <Button type="button" variant={variant} onClick={action.onClick}>
      {action.label}
    </Button>
  );
}

export function EmptyState({
  title,
  description,
  action,
  secondaryAction,
}: {
  title: string;
  description: string;
  action?: EmptyAction;
  secondaryAction?: EmptyAction;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {action || secondaryAction ? (
        <CardContent className="flex flex-wrap gap-3">
          {action ? <EmptyActionButton action={action} /> : null}
          {secondaryAction ? (
            <EmptyActionButton action={secondaryAction} variant="outline" />
          ) : null}
        </CardContent>
      ) : null}
    </Card>
  );
}
