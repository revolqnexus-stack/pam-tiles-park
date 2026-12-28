import type {
  PreTrainedModel,
  Processor,
  RawImage,
} from "@huggingface/transformers";

export const MODEL_ID: string;
export const MODEL_DTYPE: "q8";
export function embedCrops(
  processor: Processor,
  model: PreTrainedModel,
  image: RawImage,
  opts?: { crops?: boolean },
): Promise<number[][]>;
