use image::{Rgba, RgbaImage};

pub(crate) struct Grid {
    columns: Vec<usize>,
    rows: Vec<usize>,
}

struct GridVote {
    pitch: f64,
    left: u32,
    top: u32,
    columns: Vec<f64>,
    rows: Vec<f64>,
}

// Premultiplication ignores hidden RGB. The floor removes diffuse changes and noise.
fn transition(bytes: &[u8], a: usize, b: usize) -> u32 {
    let (alpha, beta) = (i32::from(bytes[a + 3]), i32::from(bytes[b + 3]));
    let strength = (alpha - beta).unsigned_abs() * 192
        + (0..3)
            .map(|channel| {
                (i32::from(bytes[a + channel]) * alpha - i32::from(bytes[b + channel]) * beta)
                    .unsigned_abs()
            })
            .sum::<u32>();
    strength.saturating_sub(8 * 255)
}

fn profiles(image: &RgbaImage) -> (Vec<f64>, Vec<f64>) {
    let (width, height) = (image.width() as usize, image.height() as usize);
    let bytes = image.as_raw();
    let mut columns = vec![0.0; width];
    let mut rows = vec![0.0; height];
    for y in (0..height).step_by((height / 384).max(1)) {
        for (x, column) in columns.iter_mut().enumerate().skip(1) {
            let index = (y * width + x) * 4;
            *column += f64::from(transition(bytes, index - 4, index));
        }
    }
    for x in (0..width).step_by((width / 384).max(1)) {
        for (y, row) in rows.iter_mut().enumerate().skip(1) {
            let index = (y * width + x) * 4;
            *row += f64::from(transition(bytes, index - width * 4, index));
        }
    }
    (columns, rows)
}

fn profile_peaks(profile: &[f64]) -> Vec<(f64, f64)> {
    let threshold = profile.iter().copied().fold(0.0, f64::max) * 0.16;
    profile
        .windows(3)
        .enumerate()
        .filter_map(|(index, values)| {
            (values[1] > threshold && values[1] > values[0] && values[1] >= values[2])
                .then_some(((index + 1) as f64, values[1]))
        })
        .collect()
}

// When most boundaries are visible, fit the entire ordered edge sequence.
// Adjacent gaps alone confuse alternating wide/narrow cells with finer pixels.
fn dense_pitch(profile: &[f64]) -> Option<f64> {
    let peaks = profile_peaks(profile);
    if peaks.len() < 8 {
        return None;
    }
    let mean_index = (peaks.len() - 1) as f64 * 0.5;
    let mean_position = peaks.iter().map(|p| p.0).sum::<f64>() / peaks.len() as f64;
    let mut covariance = 0.0;
    let mut variance = 0.0;
    for (i, &(position, _)) in peaks.iter().enumerate() {
        let index = i as f64 - mean_index;
        covariance += index * (position - mean_position);
        variance += index * index;
    }
    let pitch = covariance / variance;
    if pitch < 2.0 {
        return None;
    }
    let mut squared_error = 0.0;
    let mut largest_error = 0.0_f64;
    for (i, &(position, _)) in peaks.iter().enumerate() {
        let residual = position - mean_position - (i as f64 - mean_index) * pitch;
        squared_error += residual * residual;
        largest_error = largest_error.max(residual.abs());
    }
    ((squared_error / peaks.len() as f64).sqrt() <= pitch * 0.3
        && largest_error <= pitch * 0.45 + 0.5)
        .then_some(pitch)
}

// Score a period using nearby edge pairs, allowing a few missing or shifted
// boundaries. Adjacent pairs distinguish a pixel from a multiple of its width.
fn estimate_pitch(profile: &[f64], near: Option<f64>) -> Option<f64> {
    let peaks = profile_peaks(profile);
    if peaks.len() < 6 {
        return None;
    }
    let total: f64 = peaks.iter().map(|&(_, weight)| weight).sum();
    let gaps: Vec<_> = peaks
        .windows(2)
        .map(|pair| (pair[1].0 - pair[0].0, pair[1].1.min(pair[0].1)))
        .collect();
    let adjacent_total: f64 = gaps.iter().map(|&(_, weight)| weight).sum();
    // A period needs several repetitions over the visible content.
    let span = peaks.last()?.0 - peaks.first()?.0;
    let mut best = None;
    let mut best_score = 0.43;
    for half_steps in 4..=(span * 0.4) as usize {
        let pitch = half_steps as f64 * 0.5;
        if near.is_some_and(|expected| pitch.max(expected) / pitch.min(expected) > 1.13) {
            continue;
        }
        let tolerance = (pitch * 0.18).min(4.5) + 0.35;
        let similarity = |distance: f64| (1.0 - (distance / tolerance).powi(2)).max(0.0);
        let adjacent = gaps
            .iter()
            .map(|&(gap, weight)| weight * similarity(gap - pitch))
            .sum::<f64>()
            / adjacent_total;
        if adjacent < 0.22 {
            continue;
        }
        let mut supported = 0.0;
        let mut matches = 0;
        let mut start = 1;
        for &(position, strength) in &peaks {
            let target = position + pitch;
            while start < peaks.len() && peaks[start].0 < target - tolerance {
                start += 1;
            }
            let closest = peaks[start..]
                .iter()
                .take_while(|&&(next, _)| next < target + tolerance)
                .map(|&(next, other)| strength.min(other) * similarity(next - target))
                .fold(0.0, f64::max);
            supported += closest;
            matches += usize::from(closest > 0.0);
        }
        let score = 0.68 * supported / total + 0.32 * adjacent;
        if matches >= 5 && score > best_score {
            best_score = score;
            best = Some(pitch);
        }
    }
    best
}

fn boundary_phase(profile: &[f64], pitch: f64) -> f64 {
    (0..(pitch * 2.0).ceil() as usize)
        .map(|step| {
            let phase = step as f64 * 0.5;
            let score = profile
                .iter()
                .enumerate()
                .map(|(i, &strength)| {
                    let distance = (i as f64 - phase + pitch * 0.5).rem_euclid(pitch) - pitch * 0.5;
                    strength * (1.0 - distance.abs() / (pitch * 0.15).max(0.75)).max(0.0)
                })
                .sum::<f64>();
            (phase, score)
        })
        .max_by(|a, b| a.1.total_cmp(&b.1))
        .map_or(0.0, |p| p.0)
}

fn shared_phase(phases: &[f64], pitch: f64) -> Option<f64> {
    let distance = |a: f64, b: f64| (a - b + pitch * 0.5).rem_euclid(pitch) - pitch * 0.5;
    let tolerance = (pitch * 0.15).max(0.75);
    let center = phases.iter().copied().max_by_key(|&phase| {
        phases
            .iter()
            .filter(|&&other| distance(other, phase).abs() <= tolerance)
            .count()
    })?;
    let inliers: Vec<_> = phases
        .iter()
        .map(|&p| distance(p, center))
        .filter(|d| d.abs() <= tolerance)
        .collect();
    (inliers.len() * 4 >= phases.len() * 3)
        .then(|| (center + inliers.iter().sum::<f64>() / inliers.len() as f64).rem_euclid(pitch))
}

// A small high-contrast half-pixel patch can dominate a global edge projection.
// Give independent image regions one vote each, then require both pitch and
// phase agreement before replacing that fine lattice with the dominant grid.
fn reject_local_half_pixels(image: &RgbaImage, pitch: f64) -> Option<(f64, f64, f64)> {
    let nx = (image.width() as f64 / (pitch * 20.0))
        .floor()
        .clamp(2.0, 4.0) as u32;
    let ny = (image.height() as f64 / (pitch * 20.0))
        .floor()
        .clamp(2.0, 4.0) as u32;
    let mut active = 0;
    let mut fine = 0;
    let mut coarse = Vec::new();
    for y in 0..ny {
        for x in 0..nx {
            let left = x * image.width() / nx;
            let top = y * image.height() / ny;
            let width = (x + 1) * image.width() / nx - left;
            let height = (y + 1) * image.height() / ny - top;
            let patch = image::imageops::crop_imm(image, left, top, width, height).to_image();
            let (columns, rows) = profiles(&patch);
            if columns.iter().filter(|&&v| v > 0.0).count() < 6
                || rows.iter().filter(|&&v| v > 0.0).count() < 6
            {
                continue;
            }
            active += 1;
            let small = estimate_pitch(&columns, Some(pitch))
                .zip(estimate_pitch(&rows, Some(pitch)))
                .filter(|(px, py)| px.max(*py) / px.min(*py) <= 1.13);
            let large = estimate_pitch(&columns, Some(pitch * 2.0))
                .zip(estimate_pitch(&rows, Some(pitch * 2.0)));
            match (small, large) {
                (None, Some((px, py))) if px.max(py) / px.min(py) <= 1.13 => {
                    coarse.push(GridVote {
                        pitch: (px + py) * 0.5,
                        left,
                        top,
                        columns,
                        rows,
                    });
                }
                (Some(_), None) => fine += 1,
                _ => {}
            }
        }
    }
    // Coarsening is specific to a minority fine-grid region. A globally fine
    // image, an ambiguous mixture, or a uniform coarse proposal stays unchanged.
    if fine == 0
        || coarse.len() < 3
        || coarse.len() * 4 < (coarse.len() + fine) * 3
        || coarse.len() * 2 < active
    {
        return None;
    }
    let mut pitches: Vec<_> = coarse.iter().map(|vote| vote.pitch).collect();
    pitches.sort_by(f64::total_cmp);
    let selected = pitches[pitches.len() / 2];
    let x_phases: Vec<_> = coarse
        .iter()
        .map(|vote| {
            (boundary_phase(&vote.columns, selected) + f64::from(vote.left)).rem_euclid(selected)
        })
        .collect();
    let y_phases: Vec<_> = coarse
        .iter()
        .map(|vote| {
            (boundary_phase(&vote.rows, selected) + f64::from(vote.top)).rem_euclid(selected)
        })
        .collect();
    Some((
        selected,
        shared_phase(&x_phases, selected)?,
        shared_phase(&y_phases, selected)?,
    ))
}

fn cuts(profile: &[f64], pitch: f64, fixed_origin: bool, origin: Option<f64>) -> Vec<usize> {
    let size = profile.len();
    let (anchor, strength) = profile
        .iter()
        .copied()
        .enumerate()
        .filter(|&(i, _)| {
            origin.is_none_or(|phase| {
                let distance = (i as f64 - phase + pitch * 0.5).rem_euclid(pitch) - pitch * 0.5;
                distance.abs() <= (pitch * 0.15).max(0.75)
            })
        })
        .max_by(|a, b| a.1.total_cmp(&b.1))
        .expect("detected axes have at least six edges");
    let radius = pitch * 0.31;
    let walk = |direction: f64| {
        let mut edges = Vec::new();
        let mut step = 1;
        let mut previous = anchor as f64;
        loop {
            let expected = if fixed_origin {
                anchor as f64 + direction * pitch * step as f64
            } else {
                previous + direction * pitch
            };
            // Absorb small partial cells at the canvas edge into the outer cell.
            if expected < pitch * 0.45 || expected > size as f64 - pitch * 0.45 {
                break;
            }
            let left = ((expected - radius).ceil() as usize).max(1);
            let right = ((expected + radius).floor() as usize).min(size - 1);
            let mut score = strength * 0.13;
            let mut position = expected;
            for (edge, &strength) in profile.iter().enumerate().take(right + 1).skip(left) {
                let shift = (edge as f64 - expected).abs() / radius;
                let candidate = strength * (1.0 - 0.35 * shift);
                if candidate > score {
                    score = candidate;
                    position = edge as f64;
                }
            }
            edges.push(position.round() as usize);
            previous = position;
            step += 1;
        }
        edges
    };
    let before = walk(-1.0);
    let after = walk(1.0);
    std::iter::once(0)
        .chain(before.into_iter().rev())
        .chain(std::iter::once(anchor))
        .chain(after)
        .chain(std::iter::once(size))
        .collect()
}

fn align_cell_edge(cuts: &[usize], index: usize, strength: impl Fn(usize) -> u32) -> usize {
    let center = cuts[index];
    if index == 0 || index + 1 == cuts.len() {
        return center;
    }
    let radius = ((center - cuts[index - 1]).min(cuts[index + 1] - center) / 4).min(8);
    if radius == 0 {
        return center;
    }
    // Reuse the same edge for neighbors in this strip. A small alignment prior
    // leaves an undetectable boundary in its globally estimated position.
    let mut aligned = center;
    let mut best = strength(center) * 4;
    for edge in center - radius..=center + radius {
        let score = strength(edge) * (4 * radius - edge.abs_diff(center)) as u32 / radius as u32;
        if score > best {
            (aligned, best) = (edge, score);
        }
    }
    aligned
}

impl Grid {
    pub(crate) fn detect(image: &RgbaImage) -> Option<Self> {
        let (columns, rows) = profiles(image);
        let old = || -> Option<f64> {
            let (mut x, mut y) = (
                estimate_pitch(&columns, None)?,
                estimate_pitch(&rows, None)?,
            );
            if x.max(y) / x.min(y) > 1.13 {
                if x > y {
                    y = estimate_pitch(&rows, Some(x))?;
                } else {
                    x = estimate_pitch(&columns, Some(y))?;
                }
            }
            Some((x + y) / 2.0)
        };
        let primary = old();
        let regular = dense_pitch(&columns)
            .zip(dense_pitch(&rows))
            .and_then(|(x, y)| (x.max(y) / x.min(y) <= 1.13).then_some((x + y) * 0.5));
        let corrected =
            regular.filter(|&p| primary.is_none_or(|prior| p.max(prior) / p.min(prior) > 1.13));
        let mut fallback = false;
        let pitch = if let Some(p) = corrected {
            fallback = true;
            p
        } else if let Some(p) = primary {
            p
        } else {
            fallback = true;
            // Bound the memory and work of the independent candidate detector.
            // Its result is only a proposal: square pixels still need agreement
            // between the two axes, otherwise keep the source unchanged.
            if columns.iter().filter(|&&v| v > 0.0).count() < 6
                || rows.iter().filter(|&&v| v > 0.0).count() < 6
            {
                return None;
            }
            let factor = image.width().max(image.height()).div_ceil(1536).max(1);
            if image.width() / factor < 32 || image.height() / factor < 32 {
                return None;
            }
            let scaled;
            let analysis = if factor > 1 {
                scaled = image::imageops::resize(
                    image,
                    image.width() / factor,
                    image.height() / factor,
                    image::imageops::FilterType::Triangle,
                );
                &scaled
            } else {
                image
            };
            let d = pixelfixer::core::detect_full(
                analysis.as_raw(),
                analysis.width() as usize,
                analysis.height() as usize,
            );
            if d.step_x < 2.05
                || d.step_y < 2.05
                || d.step_x.max(d.step_y) / d.step_x.min(d.step_y) > 1.13
            {
                return None;
            }
            let proposed = (d.step_x + d.step_y) / 2.0 * f64::from(factor);
            if proposed >= 5.0 {
                proposed * 0.5
            } else {
                proposed
            }
        };
        let correction = reject_local_half_pixels(image, pitch);
        let (pitch, x_phase, y_phase) = match correction {
            Some((p, x, y)) => (p, Some(x), Some(y)),
            None => (pitch, None, None),
        };
        Some(Self {
            columns: cuts(&columns, pitch, fallback || correction.is_some(), x_phase),
            rows: cuts(&rows, pitch, fallback || correction.is_some(), y_phase),
        })
    }

    pub(crate) fn dimensions(&self) -> (u32, u32) {
        (
            (self.columns.len() - 1) as u32,
            (self.rows.len() - 1) as u32,
        )
    }

    pub(crate) fn sample(&self, source: &RgbaImage) -> RgbaImage {
        let (width, height) = self.dimensions();
        let stride = source.width() as usize * 4;
        let bytes = source.as_raw();
        RgbaImage::from_fn(width, height, |x, y| {
            let (x, y) = (x as usize, y as usize);
            let (x0, y0) = (self.columns[x], self.rows[y]);
            let (w, h) = (self.columns[x + 1] - x0, self.rows[y + 1] - y0);
            let vertical = |edge| {
                [1, 2, 3]
                    .into_iter()
                    .map(|part| {
                        let pixel = (y0 + h * part / 4) * stride + edge * 4;
                        transition(bytes, pixel - 4, pixel)
                    })
                    .sum()
            };
            let horizontal = |edge| {
                [1, 2, 3]
                    .into_iter()
                    .map(|part| {
                        let pixel = edge * stride + (x0 + w * part / 4) * 4;
                        transition(bytes, pixel - stride, pixel)
                    })
                    .sum()
            };
            let left = align_cell_edge(&self.columns, x, vertical);
            let right = align_cell_edge(&self.columns, x + 1, vertical);
            let top = align_cell_edge(&self.rows, y, horizontal);
            let bottom = align_cell_edge(&self.rows, y + 1, horizontal);
            let mut representative = Rgba([0; 4]);
            let mut nearest = u32::MAX;
            let mut count = 0;
            for iy in [1_usize, 2, 3] {
                for ix in [1_usize, 2, 3] {
                    let pixel = source.get_pixel(
                        (left + (right - left) * ix / 4) as u32,
                        (top + (bottom - top) * iy / 4) as u32,
                    );
                    if pixel[3] >= 128 {
                        let distance = (ix.abs_diff(2) + iy.abs_diff(2)) as u32;
                        if distance < nearest {
                            (representative, nearest) = (*pixel, distance);
                        }
                        count += 1;
                    }
                }
            }
            if count < 5 {
                return Rgba([0; 4]);
            }
            representative[3] = 255;
            representative
        })
    }
}

#[cfg(test)]
mod grid_tests {
    use super::cuts;

    #[test]
    fn fixed_origin_does_not_accumulate_edge_shifts() {
        let mut profile = vec![0.0; 200];
        profile[10] = 100.0;
        // Repeated local edges displaced from the ideal positions used to
        // accumulate drift and could stretch one axis of the result.
        for edge in (21..200).step_by(10) {
            profile[edge] = 80.0;
        }
        let boundaries = cuts(&profile, 10.0, true, None);
        assert_eq!(boundaries.len() - 1, 20);
        assert!(boundaries.windows(2).all(|pair| pair[1] > pair[0]));
        assert_eq!(boundaries.last().copied(), Some(200));
    }
}
