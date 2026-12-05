import ListForm from "./ListForm";

import { GratitudeFormData } from "@/types/data";

const FIELDS = ["gratitude1", "gratitude2", "gratitude3"] as const;

type GratitudeFormProps = {
  values: GratitudeFormData,
  onChange: (values: GratitudeFormData) => void,
};

export default function GratitudeForm({ values, onChange }: GratitudeFormProps) {
  return <ListForm prompt="I am grateful for ..." fields={FIELDS} values={values} onChange={onChange} />;
}
