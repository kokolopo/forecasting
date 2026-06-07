import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatNumber } from "@/lib/utils";
import type { Forecast } from "@/types";

interface RecentForecastsProps {
  data: Forecast[];
}

export function RecentForecasts({ data }: RecentForecastsProps) {
  if (data.length === 0) {
    return (
      <Card className="border border-border/50 shadow-sm h-full">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">
            Forecast Terbaru
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-3">
              <span className="text-2xl">📊</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Belum ada data forecast
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Jalankan forecast pertama Anda di menu Forecasting
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-border/50 shadow-sm h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">
          Forecast Terbaru
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data.map((forecast) => (
            <div
              key={forecast.id}
              className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="space-y-1">
                <p className="text-sm font-medium">
                  {forecast.product?.product_name || "Unknown Product"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(forecast.created_at, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div className="text-right space-y-1">
                <p className="text-sm font-semibold">
                  {formatNumber(forecast.forecast_value)} unit
                </p>
                <Badge variant="secondary" className="text-[10px]">
                  {forecast.forecast_period} bulan
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
