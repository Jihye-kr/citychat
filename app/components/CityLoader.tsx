"use client";

import { useEffect } from "react";
import { useCityStore } from "../stores/useCitystore";

export default function CityLoader() {
  const addCities = useCityStore((state) => state.addCities);

  useEffect(() => {
    const loadCities = async () => {
      try {
        const response = await fetch("/api/cities");
        if (!response.ok) {
          throw new Error(`도시 정보 요청 실패: ${response.status}`);
        }
        addCities(await response.json());
      } catch (error) {
        console.error("도시 정보를 불러오지 못했습니다.", error);
      }
    };
    loadCities();
  }, [addCities]);

  return null;
}

