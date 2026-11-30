use image::{
    codecs::gif::{GifDecoder, GifEncoder, Repeat},
    AnimationDecoder, Frame, ImageDecoder, ImageFormat, ImageReader, Rgba, RgbaImage,
};
use std::collections::BTreeMap;
use std::io::Cursor;

const MAX_EDGE: u32 = 3840;
const MAX_PIXELS: u64 = 8_294_400;
const MAX_BYTES: u32 = 50 << 20;
const LCD: [[u8; 3]; 4] = [[15, 56, 15], [48, 98, 48], [139, 172, 15], [155, 188, 15]];
const MONO: [[u8; 3]; 2] = [[0; 3], [255; 3]];
const EGA: [[u8; 3]; 16] = [
    [0, 0, 0],
    [0, 0, 170],
    [0, 170, 0],
    [0, 170, 170],
    [170, 0, 0],
    [170, 0, 170],
    [170, 85, 0],
    [170, 170, 170],
    [85, 85, 85],
    [85, 85, 255],
    [85, 255, 85],
    [85, 255, 255],
    [255, 85, 85],
    [255, 85, 255],
    [255, 255, 85],
    [255, 255, 255],
];

struct Grid {
    columns: Vec<usize>,
    rows: Vec<usize>,
}

fn limits() -> image::Limits {
    let mut limits = image::Limits::default();
    limits.max_image_width = Some(MAX_EDGE);
    limits.max_image_height = Some(MAX_EDGE);
    limits.max_alloc = Some(96 << 20);
    limits
}

fn valid_dimensions((width, height): (u32, u32)) -> bool {
    width > 0
        && height > 0
        && width <= MAX_EDGE
        && height <= MAX_EDGE
        && u64::from(width) * u64::from(height) <= MAX_PIXELS
}

// Like Sprite Fusion Pixel Snapper, use projected edges and locally adjusted
// grid cuts before resampling so a few shifted edges don't offset the entire grid.
fn profiles(image: &RgbaImage) -> (Vec<f64>, Vec<f64>) {
    let (width, height) = (image.width() as usize, image.height() as usize);
    let bytes = image.as_raw();
    let change = |a: usize, b: usize| {
        let (alpha, beta) = (i32::from(bytes[a + 3]), i32::from(bytes[b + 3]));
        (alpha - beta).unsigned_abs() * 192
            + (0..3)
                .map(|channel| {
                    (i32::from(bytes[a + channel]) * alpha - i32::from(bytes[b + channel]) * beta)
                        .unsigned_abs()
                })
                .sum::<u32>()
    };
    let mut columns = vec![0.0; width];
    let mut rows = vec![0.0; height];
    for y in (0..height).step_by((height / 320).max(1)) {
        for (x, column) in columns.iter_mut().enumerate().skip(1) {
            let index = (y * width + x) * 4;
            *column += f64::from(change(index - 4, index));
        }
    }
    for x in (0..width).step_by((width / 320).max(1)) {
        for (y, row) in rows.iter_mut().enumerate().skip(1) {
            let index = (y * width + x) * 4;
            *row += f64::from(change(index - width * 4, index));
        }
    }
    (columns, rows)
}

fn estimate_pitch(profile: &[f64], lower: f64, upper: f64) -> Option<(f64, f64)> {
    let threshold = profile.iter().copied().fold(0.0, f64::max) * 0.22;
    let peaks: Vec<_> = profile
        .windows(3)
        .enumerate()
        .filter_map(|(index, values)| {
            (values[1] > threshold && values[1] > values[0] && values[1] >= values[2])
                .then_some(index + 1)
        })
        .collect();
    let mut gaps: Vec<_> = peaks
        .windows(2)
        .map(|pair| (pair[1] - pair[0]) as f64)
        .filter(|gap| *gap >= lower)
        .collect();
    if gaps.len() < 4 {
        return None;
    }
    gaps.sort_unstable_by(f64::total_cmp);
    let pitch = gaps[gaps.len() / 2];
    if pitch > upper {
        return None;
    }
    let consistent = gaps
        .iter()
        .filter(|&&gap| {
            let count = (gap / pitch).round().max(1.0);
            (gap - count * pitch).abs() <= (pitch * 0.16).max(1.0)
        })
        .count();
    let confidence = consistent as f64 / gaps.len() as f64;
    (confidence >= 0.62).then_some((pitch, confidence))
}

fn cuts(profile: &[f64], pitch: f64) -> Vec<usize> {
    let size = profile.len();
    let cells = ((size as f64 / pitch).round() as usize).clamp(1, size);
    let step = size as f64 / cells as f64;
    let window = (step * 0.28).floor() as usize;
    let threshold = profile.iter().copied().fold(0.0, f64::max) * 0.12;
    let mut edges = vec![0];
    for cell in 1..cells {
        let center = (cell as f64 * step).round() as usize;
        let left = center.saturating_sub(window).max(edges[cell - 1] + 1);
        let right = (center + window).min(size - (cells - cell));
        let mut edge = center.clamp(left, right);
        let mut score = threshold;
        for (x, &strength) in profile.iter().enumerate().take(right + 1).skip(left) {
            let nearby = 1.0 - 0.3 * x.abs_diff(center) as f64 / (window + 1) as f64;
            if strength * nearby > score {
                score = strength * nearby;
                edge = x;
            }
        }
        edges.push(edge);
    }
    edges.push(size);
    edges
}

impl Grid {
    fn detect(image: &RgbaImage, style: u32) -> Self {
        let (target, cap) = match style {
            1 => (40, 64),
            2 => (96, 192),
            3 => (176, 288),
            4 => (128, 224),
            _ => (128, 256),
        };
        let longest = image.width().max(image.height()) as f64;
        let (columns, rows) = profiles(image);
        let lower = (longest / f64::from(cap)).max(2.0);
        let upper = (longest / 12.0).max(lower);
        let column_pitch = estimate_pitch(&columns, lower, upper);
        let row_pitch = estimate_pitch(&rows, lower, upper);
        let pitch = match (column_pitch, row_pitch) {
            (Some((x, _)), Some((y, _))) if x.max(y) / x.min(y) <= 1.25 => (x + y) / 2.0,
            (Some((x, a)), Some((y, b))) => {
                if a >= b {
                    x
                } else {
                    y
                }
            }
            (Some((pitch, _)), None) | (None, Some((pitch, _))) => pitch,
            (None, None) => (longest / f64::from(target)).max(1.0),
        };
        Self {
            columns: cuts(&columns, pitch),
            rows: cuts(&rows, pitch),
        }
    }

    fn sample(&self, source: &RgbaImage) -> RgbaImage {
        RgbaImage::from_fn(
            (self.columns.len() - 1) as u32,
            (self.rows.len() - 1) as u32,
            |x, y| {
                let (x, y) = (x as usize, y as usize);
                let (left, top) = (self.columns[x], self.rows[y]);
                let (width, height) = (self.columns[x + 1] - left, self.rows[y + 1] - top);
                let mut channels = [[0u8; 9]; 3];
                let mut count = 0;
                for iy in [1, 2, 3] {
                    for ix in [1, 2, 3] {
                        let pixel = source.get_pixel(
                            (left + width * ix / 4) as u32,
                            (top + height * iy / 4) as u32,
                        );
                        if pixel[3] >= 128 {
                            for color in 0..3 {
                                channels[color][count] = pixel[color];
                            }
                            count += 1;
                        }
                    }
                }
                if count < 5 {
                    return Rgba([0; 4]);
                }
                for channel in &mut channels {
                    channel[..count].sort_unstable();
                }
                Rgba([
                    channels[0][count / 2],
                    channels[1][count / 2],
                    channels[2][count / 2],
                    255,
                ])
            },
        )
    }
}

type Color = ([u8; 3], u32);

fn color_range(colors: &[Color]) -> (usize, u8) {
    let mut minimum = [255; 3];
    let mut maximum = [0; 3];
    for (rgb, _) in colors {
        for index in 0..3 {
            minimum[index] = minimum[index].min(rgb[index]);
            maximum[index] = maximum[index].max(rgb[index]);
        }
    }
    (0..3)
        .map(|i| (i, maximum[i] - minimum[i]))
        .max_by_key(|item| item.1)
        .unwrap()
}

fn adaptive_palette(frames: &[(RgbaImage, image::Delay)]) -> Vec<[u8; 3]> {
    let mut histogram = BTreeMap::<[u8; 3], u32>::new();
    let count = frames
        .iter()
        .map(|(frame, _)| frame.as_raw().len() / 4)
        .sum::<usize>();
    let stride = count.div_ceil(65_536).max(1);
    for (frame, _) in frames {
        for pixel in frame
            .pixels()
            .step_by(stride)
            .filter(|pixel| pixel[3] == 255)
        {
            *histogram.entry([pixel[0], pixel[1], pixel[2]]).or_default() += 1;
        }
    }
    if histogram.is_empty() {
        return vec![[0; 3]];
    }
    let mut clusters = vec![histogram.into_iter().collect::<Vec<Color>>()];
    while clusters.len() < 32 {
        let candidate = clusters
            .iter()
            .enumerate()
            .filter(|(_, colors)| colors.len() > 1)
            .map(|(index, colors)| {
                let (channel, range) = color_range(colors);
                (index, channel, u64::from(range) * colors.len() as u64)
            })
            .max_by_key(|item| item.2);
        let Some((index, channel, _)) = candidate else {
            break;
        };
        let colors = &mut clusters[index];
        colors.sort_unstable_by_key(|(rgb, _)| (rgb[channel], *rgb));
        let halfway = colors.iter().map(|(_, count)| *count).sum::<u32>() / 2;
        let mut total = 0;
        let split = colors
            .iter()
            .position(|(_, count)| {
                total += count;
                total >= halfway
            })
            .map_or(1, |index| index + 1)
            .min(colors.len() - 1);
        let rest = colors.split_off(split);
        clusters.push(rest);
    }
    clusters
        .into_iter()
        .map(|colors| {
            let (sums, count) =
                colors
                    .iter()
                    .fold(([0_u64; 3], 0_u64), |(mut sums, total), (rgb, count)| {
                        for i in 0..3 {
                            sums[i] += u64::from(rgb[i]) * u64::from(*count);
                        }
                        (sums, total + u64::from(*count))
                    });
            sums.map(|sum| ((sum + count / 2) / count) as u8)
        })
        .collect()
}

fn recolor(image: &mut RgbaImage, palette: &[[u8; 3]]) {
    for pixel in image.pixels_mut().filter(|pixel| pixel[3] != 0) {
        let rgb = palette
            .iter()
            .min_by_key(|&&rgb| {
                let r = i32::from(pixel[0]) - i32::from(rgb[0]);
                let g = i32::from(pixel[1]) - i32::from(rgb[1]);
                let b = i32::from(pixel[2]) - i32::from(rgb[2]);
                3 * r * r + 6 * g * g + b * b
            })
            .unwrap();
        *pixel = Rgba([rgb[0], rgb[1], rgb[2], 255]);
    }
}

fn process(input: &[u8], style: u32, palette: u32) -> Option<Vec<u8>> {
    let mut frames = Vec::new();
    let animated = input.starts_with(b"GIF87a") || input.starts_with(b"GIF89a");
    if animated {
        let mut decoder = GifDecoder::new(Cursor::new(input)).ok()?;
        decoder.set_limits(limits()).ok()?;
        if !valid_dimensions(decoder.dimensions()) {
            return None;
        }
        let mut grid = None;
        for frame in decoder.into_frames() {
            if frames.len() == 64 {
                return None;
            }
            let frame = frame.ok()?;
            let pixels = frame.buffer();
            let grid = grid.get_or_insert_with(|| Grid::detect(pixels, style));
            frames.push((grid.sample(pixels), frame.delay()));
        }
        if frames.is_empty() {
            return None;
        }
    } else {
        let mut reader = ImageReader::new(Cursor::new(input))
            .with_guessed_format()
            .ok()?;
        reader.limits(limits());
        let image = reader.decode().ok()?.into_rgba8();
        if !valid_dimensions(image.dimensions()) {
            return None;
        }
        frames.push((
            Grid::detect(&image, style).sample(&image),
            image::Delay::from_numer_denom_ms(0, 1),
        ));
    }
    let adaptive;
    let colors: &[[u8; 3]] = match palette {
        0 => {
            adaptive = adaptive_palette(&frames);
            &adaptive
        }
        1 => &LCD,
        2 => &EGA,
        3 => &MONO,
        4 => &[],
        _ => return None,
    };
    if !colors.is_empty() {
        for (image, _) in &mut frames {
            recolor(image, colors);
        }
    }
    let mut output = Vec::new();
    if animated {
        let mut encoder = GifEncoder::new_with_speed(&mut output, 10);
        encoder.set_repeat(Repeat::Infinite).ok()?;
        encoder
            .encode_frames(
                frames
                    .into_iter()
                    .map(|(image, delay)| Frame::from_parts(image, 0, 0, delay)),
            )
            .ok()?;
    } else {
        frames[0]
            .0
            .write_to(&mut Cursor::new(&mut output), ImageFormat::Png)
            .ok()?;
    }
    Some(output)
}

#[no_mangle]
pub extern "C" fn pixel_grid_alloc(length: u32) -> *mut u8 {
    if length == 0 || length > MAX_BYTES {
        return std::ptr::null_mut();
    }
    Box::into_raw(vec![0; length as usize].into_boxed_slice()).cast()
}

/// # Safety
/// The pointer and length must be the original pair returned to the caller by this library.
#[no_mangle]
pub unsafe extern "C" fn pixel_grid_free(pointer: *mut u8, length: u32) {
    if !pointer.is_null() {
        drop(Box::from_raw(std::ptr::slice_from_raw_parts_mut(
            pointer,
            length as usize,
        )));
    }
}

/// # Safety
/// input must contain length readable bytes and output_length must be writable.
#[no_mangle]
pub unsafe extern "C" fn pixel_grid_process(
    input: *const u8,
    length: u32,
    style: u32,
    palette: u32,
    output_length: *mut u32,
) -> *mut u8 {
    *output_length = 0;
    if input.is_null() || length == 0 || length > MAX_BYTES || style > 4 {
        return std::ptr::null_mut();
    }
    let bytes = std::slice::from_raw_parts(input, length as usize);
    let Some(output) = std::panic::catch_unwind(|| process(bytes, style, palette))
        .ok()
        .flatten()
    else {
        return std::ptr::null_mut();
    };
    *output_length = output.len() as u32;
    Box::into_raw(output.into_boxed_slice()).cast()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn recovers_a_shifted_grid_with_binary_alpha_and_lcd_colors() {
        let x_edges: Vec<_> = (0..=20)
            .map(|index| index * 9 + u32::from(index % 3 == 1))
            .collect();
        let y_edges: Vec<_> = (0..=16)
            .map(|index| index * 9 - u32::from(index % 3 == 2))
            .collect();
        let source = RgbaImage::from_fn(180, 144, |x, y| {
            let column = x_edges.partition_point(|&edge| edge <= x) - 1;
            let row = y_edges.partition_point(|&edge| edge <= y) - 1;
            if column < 3 && row < 3 {
                return Rgba([15, 56, 15, 62]);
            }
            let rgb = LCD[(column + row) % 4];
            let noise = ((x + y) % 5) as u8;
            Rgba([rgb[0] + noise, rgb[1] + noise, rgb[2] + noise, 255])
        });
        let mut png = Cursor::new(Vec::new());
        source.write_to(&mut png, ImageFormat::Png).unwrap();
        let recovered = process(png.get_ref(), 1, 1).unwrap();
        let result = image::load_from_memory(&recovered).unwrap().into_rgba8();
        assert_eq!(result.dimensions(), (20, 16));
        for (x, y, pixel) in result.enumerate_pixels() {
            let [r, g, b] = LCD[(x as usize + y as usize) % 4];
            let expected = if x < 3 && y < 3 {
                [0; 4]
            } else {
                [r, g, b, 255]
            };
            assert_eq!(pixel.0, expected, "cell {x}, {y}");
        }
    }
}
