import styles from "./catalog-preview-picker.module.css";

type PreviewChoice = Readonly<{ value: string; label: string }>;

type CatalogPreviewPickerProps = Readonly<{
  name: string;
  label: string;
  caption?: string;
  choices: readonly PreviewChoice[];
  defaultValue: string;
}>;

/** Native selection keeps the catalogue preview usable before hydration. */
export function CatalogPreviewPicker({
  name,
  label,
  caption = label,
  choices,
  defaultValue,
}: CatalogPreviewPickerProps) {
  return (
    <fieldset className={styles.picker}>
      <legend className="sr-only">{label}</legend>
      {caption && (
        <span className={styles.caption} aria-hidden="true">
          {caption}
        </span>
      )}
      <div className={styles.choices}>
        {choices.map((choice) => (
          <label key={choice.value} className={styles.choice}>
            <input
              type="radio"
              name={name}
              value={choice.value}
              defaultChecked={choice.value === defaultValue}
              aria-controls={`${name}-${choice.value}`}
              className="sr-only"
            />
            <span>{choice.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
