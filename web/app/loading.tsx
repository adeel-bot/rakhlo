"use client";

import { useContext, useEffect } from "react";
import { Waiting } from "../components/page-loader";

export default function Loading() {
  const begin = useContext(Waiting);
  useEffect(begin, [begin]);
  return null;
}
