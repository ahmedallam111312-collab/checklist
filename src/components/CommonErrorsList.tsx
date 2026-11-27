"use client";

import React from "react";
import { ListItem } from "@/types/database";
import { ClinicalListSection } from "@/components/ClinicalListSection";

interface CommonErrorsListProps {
  items: ListItem[];
}

export function CommonErrorsList({ items }: CommonErrorsListProps) {
  return <ClinicalListSection kind="common_mistake" items={items} />;
}
