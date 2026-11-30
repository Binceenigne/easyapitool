use image::{
    codecs::png::{CompressionType, FilterType, PngEncoder},
    imageops::Nearest,
    ImageEncoder, ImageFormat, ImageReader,
};
use std::borrow::Cow;
use std::io::Cursor;

// Use an integer factor so each original pixel occupies an equally sized block.
fn factor(width: u32, height: u32, longest_edge: u32) -> u32 {
    (longest_edge / width.max(height)).max(1)
}

pub(crate) fn enlarge(input: &[u8], longest_edge: u32) -> Option<Vec<u8>> {
    if input.starts_with(b"GIF87a") || input.starts_with(b"GIF89a") {
        return enlarge_gif(input, longest_edge);
    }
    let mut reader = ImageReader::with_format(Cursor::new(input), ImageFormat::Png);
    reader.limits(super::limits());
    let original = reader.decode().ok()?.into_rgba8();
    let (width, height) = original.dimensions();
    if !super::valid_dimensions((width, height)) {
        return None;
    }
    let scale = factor(width, height, longest_edge);
    if scale == 1 {
        return Some(input.to_vec());
    }
    let enlarged = image::imageops::resize(&original, width * scale, height * scale, Nearest);
    let mut output = Vec::new();
    PngEncoder::new_with_quality(&mut output, CompressionType::Fast, FilterType::Sub)
        .write_image(
            enlarged.as_raw(),
            enlarged.width(),
            enlarged.height(),
            image::ExtendedColorType::Rgba8,
        )
        .ok()?;
    Some(output)
}

fn enlarge_gif(input: &[u8], longest_edge: u32) -> Option<Vec<u8>> {
    let mut settings = gif::DecodeOptions::new();
    settings.set_color_output(gif::ColorOutput::Indexed);
    let mut original = settings.read_info(Cursor::new(input)).ok()?;
    let (width, height) = (original.width(), original.height());
    if !super::valid_dimensions((width.into(), height.into())) {
        return None;
    }
    let scale = factor(width.into(), height.into(), longest_edge) as u16;
    if scale == 1 {
        return Some(input.to_vec());
    }
    let mut output = Vec::new();
    {
        let mut encoder = gif::Encoder::new(
            &mut output,
            width * scale,
            height * scale,
            original.global_palette().unwrap_or_default(),
        )
        .ok()?;
        encoder.set_repeat(original.repeat()).ok()?;
        let mut count = 0;
        while let Some(frame) = original.read_next_frame().ok()? {
            count += 1;
            if count > super::MAX_FRAMES || frame.width == 0 || frame.height == 0 {
                return None;
            }
            let row_width = usize::from(frame.width * scale);
            let mut buffer = Vec::with_capacity(row_width * usize::from(frame.height * scale));
            for row in frame.buffer.chunks_exact(usize::from(frame.width)) {
                let start = buffer.len();
                for &index in row {
                    buffer.extend(std::iter::repeat_n(index, usize::from(scale)));
                }
                for _ in 1..scale {
                    buffer.extend_from_within(start..start + row_width);
                }
            }
            let enlarged = gif::Frame {
                width: frame.width * scale,
                height: frame.height * scale,
                left: frame.left * scale,
                top: frame.top * scale,
                buffer: Cow::Owned(buffer),
                ..frame.clone()
            };
            encoder.write_frame(&enlarged).ok()?;
        }
    }
    Some(output)
}
