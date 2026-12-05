import ListForm from "./ListForm";

import { TodayGreatFormData } from "@/types/data";

const FIELDS = ["great1", "great2", "great3"] as const;

type TodayGreatFormProps = {
  values: TodayGreatFormData,
  onChange: (values: TodayGreatFormData) => void,
};

export default function TodayGreatForm({ values, onChange }: TodayGreatFormProps) {
  return (
    <ListForm prompt="What would make today great?" fields={FIELDS} values={values} onChange={onChange} />
  );
}
