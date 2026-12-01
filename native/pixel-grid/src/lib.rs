mod grid;
mod scale;

use grid::Grid;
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

fn sample_colors(histogram: &mut BTreeMap<[u8; 3], u32>, image: &RgbaImage, stride: usize) {
    for pixel in image
        .pixels()
        .step_by(stride)
        .filter(|pixel| pixel[3] >= 128)
    {
        *histogram.entry([pixel[0], pixel[1], pixel[2]]).or_default() += 1;
    }
}

fn adaptive_palette(histogram: BTreeMap<[u8; 3], u32>) -> Vec<[u8; 3]> {
    if histogram.is_empty() {
        return vec![[0; 3]];
    }
    let mut clusters = vec![histogram.into_iter().collect::<Vec<Color>>()];
    while clusters.len() < 192 {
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
        *pixel = Rgba([rgb[0], rgb[1], rgb[2], pixel[3]]);
    }
}

fn merge_nearby_tones(image: &mut RgbaImage) {
    let mut tones = BTreeMap::<[u8; 3], ([u64; 3], u64)>::new();
    let key = |pixel: &Rgba<u8>| [pixel[0] >> 3, pixel[1] >> 3, pixel[2] >> 3];
    for pixel in image.pixels().filter(|pixel| pixel[3] != 0) {
        let (sums, count) = tones.entry(key(pixel)).or_default();
        for channel in 0..3 {
            sums[channel] += u64::from(pixel[channel]);
        }
        *count += 1;
    }
    for pixel in image.pixels_mut().filter(|pixel| pixel[3] != 0) {
        let (sums, count) = tones[&key(pixel)];
        for channel in 0..3 {
            pixel[channel] = ((sums[channel] + count / 2) / count) as u8;
        }
    }
}

fn fixed_palette(palette: u32) -> Option<&'static [[u8; 3]]> {
    match palette {
        1 => Some(&LCD),
        2 => Some(&EGA),
        3 => Some(&MONO),
        _ => None,
    }
}

const MAX_FRAMES: usize = 64;

fn gif_frames(input: &[u8]) -> Option<image::Frames<'_>> {
    let mut decoder = GifDecoder::new(Cursor::new(input)).ok()?;
    decoder.set_limits(limits()).ok()?;
    valid_dimensions(decoder.dimensions()).then(|| decoder.into_frames())
}

fn recover_gif(input: &[u8], palette: u32) -> Option<Vec<u8>> {
    let mut frames = gif_frames(input)?;
    let first = frames.next()?.ok()?;
    let grid = Grid::detect(first.buffer());
    if grid.is_none() && fixed_palette(palette).is_none() {
        for (index, frame) in frames.enumerate() {
            if index >= MAX_FRAMES - 1 {
                return None;
            }
            frame.ok()?;
        }
        return Some(input.to_vec());
    }
    let adaptive;
    let colors = if let (0, Some(grid)) = (palette, &grid) {
        let (width, height) = grid.dimensions();
        let stride = (width as usize * height as usize * MAX_FRAMES)
            .div_ceil(65_536)
            .max(1);
        let mut histogram = BTreeMap::new();
        for (index, frame) in std::iter::once(Ok(first)).chain(frames).enumerate() {
            if index >= MAX_FRAMES {
                return None;
            }
            sample_colors(&mut histogram, &grid.sample(frame.ok()?.buffer()), stride);
        }
        adaptive = adaptive_palette(histogram);
        Some(adaptive.as_slice())
    } else {
        drop(first);
        drop(frames);
        fixed_palette(palette)
    };
    let mut output = Vec::new();
    let mut encoder = GifEncoder::new_with_speed(&mut output, 10);
    encoder.set_repeat(Repeat::Infinite).ok()?;
    for (index, frame) in gif_frames(input)?.enumerate() {
        if index >= MAX_FRAMES {
            return None;
        }
        let frame = frame.ok()?;
        let delay = frame.delay();
        let mut sampled = match &grid {
            Some(grid) => grid.sample(frame.buffer()),
            None => frame.into_buffer(),
        };
        if let Some(colors) = colors {
            recolor(&mut sampled, colors);
        }
        encoder
            .encode_frame(Frame::from_parts(sampled, 0, 0, delay))
            .ok()?;
    }
    drop(encoder);
    Some(output)
}

fn process(input: &[u8], palette: u32) -> Option<Vec<u8>> {
    if input.starts_with(b"GIF87a") || input.starts_with(b"GIF89a") {
        return recover_gif(input, palette);
    }
    let mut reader = ImageReader::new(Cursor::new(input))
        .with_guessed_format()
        .ok()?;
    reader.limits(limits());
    let is_png = reader.format() == Some(ImageFormat::Png);
    let source = reader.decode().ok()?.into_rgba8();
    if !valid_dimensions(source.dimensions()) {
        return None;
    }
    let grid = Grid::detect(&source);
    if grid.is_none() && fixed_palette(palette).is_none() && is_png {
        return Some(input.to_vec());
    }
    let recovered = grid.is_some();
    let mut image = match grid {
        Some(grid) => grid.sample(&source),
        None => source,
    };
    if let Some(colors) = fixed_palette(palette) {
        recolor(&mut image, colors);
    } else if palette == 0 && recovered {
        merge_nearby_tones(&mut image);
    }
    let mut output = Cursor::new(Vec::new());
    image.write_to(&mut output, ImageFormat::Png).ok()?;
    Some(output.into_inner())
}

#[no_mangle]
pub extern "C" fn pixel_grid_alloc(length: u32) -> *mut u8 {
    if length == 0 || length > MAX_BYTES {
        return std::ptr::null_mut();
    }
    Box::into_raw(vec![0_u8; length as usize].into_boxed_slice()).cast()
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
    if input.is_null() || length == 0 || length > MAX_BYTES || style > 4 || palette > 4 {
        return std::ptr::null_mut();
    }
    let bytes = std::slice::from_raw_parts(input, length as usize);
    let Some(output) = std::panic::catch_unwind(|| process(bytes, palette))
        .ok()
        .flatten()
    else {
        return std::ptr::null_mut();
    };
    *output_length = output.len() as u32;
    Box::into_raw(output.into_boxed_slice()).cast()
}

/// # Safety
/// input must contain length readable bytes and output_length must be writable.
#[no_mangle]
pub unsafe extern "C" fn pixel_grid_scale(
    input: *const u8,
    length: u32,
    longest_edge: u32,
    output_length: *mut u32,
) -> *mut u8 {
    *output_length = 0;
    if input.is_null()
        || length == 0
        || length > MAX_BYTES
        || !(1..=MAX_EDGE).contains(&longest_edge)
    {
        return std::ptr::null_mut();
    }
    let bytes = std::slice::from_raw_parts(input, length as usize);
    let Some(output) = std::panic::catch_unwind(|| scale::enlarge(bytes, longest_edge))
        .ok()
        .flatten()
        .filter(|result| result.len() <= MAX_BYTES as usize)
    else {
        return std::ptr::null_mut();
    };
    *output_length = output.len() as u32;
    Box::into_raw(output.into_boxed_slice()).cast()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn png(image: &RgbaImage) -> Vec<u8> {
        let mut output = Cursor::new(Vec::new());
        image.write_to(&mut output, ImageFormat::Png).unwrap();
        output.into_inner()
    }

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
        let recovered = process(&png(&source), 1).unwrap();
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

    #[test]
    fn matches_a_grid_finer_than_the_previous_close_up_limit() {
        let original = RgbaImage::from_fn(91, 77, |x, y| {
            let [r, g, b] = LCD[((x + 3 * y) % 4) as usize];
            Rgba([r, g, b, 255])
        });
        let source = image::imageops::resize(&original, 455, 385, image::imageops::Nearest);
        let recovered = process(&png(&source), 4).unwrap();
        assert_eq!(
            image::load_from_memory(&recovered).unwrap().into_rgba8(),
            original
        );
    }

    #[test]
    fn recovers_dense_boundaries_despite_alternating_cell_widths() {
        for pitch in [6, 9, 12] {
            for shift in 1..=(pitch / 3) {
                let edge = |i: u32, reverse: bool| {
                    let jitter = match i % 3 {
                        1 => shift as i32,
                        2 => -(shift as i32),
                        _ => 0,
                    };
                    (i as i32 * pitch as i32 + if reverse { -jitter } else { jitter }) as u32
                };
                let x_edges: Vec<_> = (0..=40).map(|i| edge(i, false)).collect();
                let y_edges: Vec<_> = (0..=33).map(|i| edge(i, true)).collect();
                let source = RgbaImage::from_fn(40 * pitch, 33 * pitch, |x, y| {
                    let column = x_edges.partition_point(|&v| v <= x) - 1;
                    let row = y_edges.partition_point(|&v| v <= y) - 1;
                    let [r, g, b] = LCD[(column + row) % 4];
                    Rgba([r, g, b, 255])
                });
                let result = process(&png(&source), 4).unwrap();
                let image = image::load_from_memory(&result).unwrap();
                assert_eq!(
                    (image.width(), image.height()),
                    (40, 33),
                    "pitch {pitch}, jitter {shift}"
                );
            }
        }
    }

    #[test]
    fn localized_high_contrast_half_pixels_do_not_set_the_canvas_grid() {
        for pitch in [6, 8, 12] {
            for patch_cells in [16, 32] {
                let source = RgbaImage::from_fn(64 * pitch, 64 * pitch, |x, y| {
                    let column = x / pitch;
                    let row = y / pitch;
                    let in_patch = (16..16 + patch_cells).contains(&column)
                        && (16..16 + patch_cells).contains(&row);
                    let value = if in_patch {
                        if (x / (pitch / 2) + y / (pitch / 2)) % 2 == 0 {
                            8
                        } else {
                            248
                        }
                    } else {
                        72 + ((column + row) % 4) as u8 * 4
                    };
                    Rgba([value, value, value, 255])
                });
                let grid = Grid::detect(&source).unwrap();
                assert_eq!(
                    grid.dimensions(),
                    (64, 64),
                    "pitch {pitch}, patch {patch_cells}"
                );
                for (x, y, pixel) in grid.sample(&source).enumerate_pixels() {
                    if !(16..16 + patch_cells).contains(&x) || !(16..16 + patch_cells).contains(&y)
                    {
                        let value = 72 + ((x + y) % 4) as u8 * 4;
                        assert_eq!(pixel.0, [value, value, value, 255]);
                    }
                }
            }
        }
    }

    #[test]
    fn genuinely_fine_pixels_with_a_high_contrast_patch_stay_fine() {
        let source = RgbaImage::from_fn(512, 512, |x, y| {
            let column = x / 4;
            let row = y / 4;
            let value = if (32..64).contains(&column) && (32..64).contains(&row) {
                if (column + row) % 2 == 0 {
                    8
                } else {
                    248
                }
            } else {
                72 + ((column + row) % 4) as u8 * 4
            };
            Rgba([value, value, value, 255])
        });
        assert_eq!(Grid::detect(&source).unwrap().dimensions(), (128, 128));
    }

    #[test]
    fn preserves_png_and_alpha_when_the_source_has_no_reliable_grid() {
        let source = RgbaImage::from_fn(290, 220, |x, y| {
            Rgba([(x / 2) as u8, y as u8, 192, (60 + y / 2) as u8])
        });
        let bytes = png(&source);
        assert_eq!(process(&bytes, 0).unwrap(), bytes);
        let fixed = process(&bytes, 1).unwrap();
        let output = image::load_from_memory(&fixed).unwrap().into_rgba8();
        assert_eq!(output.dimensions(), source.dimensions());
        for (before, after) in source.pixels().zip(output.pixels()) {
            assert!(LCD.contains(&[after[0], after[1], after[2]]));
            assert_eq!(after[3], before[3]);
        }
    }

    #[test]
    fn enlargement_uses_the_largest_integer_factor_within_the_limit() {
        let source = RgbaImage::from_fn(3, 5, |x, y| Rgba([x as u8, y as u8, 0, 255]));
        let enlarged = scale::enlarge(&png(&source), 22).unwrap();
        let result = image::load_from_memory(&enlarged).unwrap().into_rgba8();
        assert_eq!(result.dimensions(), (12, 20));
        for (x, y, color) in result.enumerate_pixels() {
            assert_eq!(color, source.get_pixel(x / 4, y / 4));
        }
    }
}
