import { useEffect, useState } from "react";
import { apiRequest } from "./client";

// Skill cards only know a category's name. The list is fetched once and shared by all of them.
let request = null;

export function clearCategoryImages() {
  request = null;
}

export function useCategoryImage(name) {
  const [image, setImage] = useState(null);

  useEffect(() => {
    request ??= apiRequest("/categories").catch(() => {
      request = null;
      return [];
    });
    request.then((list) => setImage(list.find((c) => c.name === name)?.image ?? null));
  }, [name]);

  return image;
}
