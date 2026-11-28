import { useRef, useState } from "react";
import { insert, setIfMissing, useClient, type ArrayOfObjectsInputProps } from "sanity";
import { Button, Flex, Stack, Text } from "@sanity/ui";
import { UploadIcon } from "@sanity/icons/Upload";

const BATCH_SIZE = 5;

const uniqueKey = () => Math.random().toString(36).slice(2, 12);

export function BatchMediaInput(props: ArrayOfObjectsInputProps) {
  const { onChange, readOnly } = props;
  const client = useClient({ apiVersion: "2025-08-15" });
  const picker = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const uploadOne = async (file: File) => {
    const isVideo = file.type.startsWith("video/");
    const asset = await client.assets.upload(isVideo ? "file" : "image", file, { filename: file.name });
    const reference = { _type: "reference" as const, _ref: asset._id };
    return isVideo
      ? { _type: "video", _key: uniqueKey(), asset: reference }
      : { _type: "image", _key: uniqueKey(), asset: reference };
  };

  const upload = async (list: FileList | null) => {
    const files = [...(list ?? [])].filter((file) => file.type.startsWith("image/") || file.type.startsWith("video/"));
    if (!files.length) return;
    setError(null);
    setProgress({ done: 0, total: files.length });
    onChange(setIfMissing([]));
    try {
      for (let start = 0; start < files.length; start += BATCH_SIZE) {
        const items = await Promise.all(files.slice(start, start + BATCH_SIZE).map(uploadOne));
        onChange(insert(items, "after", [-1]));
        setProgress({ done: Math.min(start + BATCH_SIZE, files.length), total: files.length });
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Upload failed");
    } finally {
      setProgress(null);
      if (picker.current) picker.current.value = "";
    }
  };

  return (
    <Stack gap={3}>
      {props.renderDefault(props)}
      <Flex align="center" gap={3}>
        <Button
          icon={UploadIcon}
          mode="ghost"
          text={progress ? `Uploading ${progress.done} / ${progress.total}…` : "Upload images and videos"}
          disabled={readOnly || Boolean(progress)}
          onClick={() => picker.current?.click()}
        />
        {error && (
          <Text size={1} muted>
            {error}
          </Text>
        )}
      </Flex>
      <input
        ref={picker}
        type="file"
        accept="image/*,video/*"
        multiple
        hidden
        onChange={(event) => upload(event.currentTarget.files)}
      />
    </Stack>
  );
}
