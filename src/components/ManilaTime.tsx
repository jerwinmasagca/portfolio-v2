"use client";

import { useEffect, useState } from "react";

interface ManilaTimeProps {
  compact?: boolean;
}

export default function ManilaTime({ compact = false }: ManilaTimeProps) {
  const [timeStr, setTimeStr] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const formatted = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Manila",
        hour: "2-digit",
        minute: "2-digit",
        second: compact ? undefined : "2-digit",
        hour12: true,
      }).format(new Date());
      setTimeStr(formatted);
    };
    updateTime();
    const interval = setInterval(updateTime, compact ? 15000 : 1000);
    return () => clearInterval(interval);
  }, [compact]);

  if (compact) {
    return <>{timeStr ? timeStr.split(" ")[0] : "--:--"}</>;
  }
  return <>{timeStr || "--:--"}</>;
}
