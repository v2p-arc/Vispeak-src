use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{Duration, Instant};

static GENERATION: AtomicU64 = AtomicU64::new(0);

pub fn generation() -> u64 {
    GENERATION.load(Ordering::SeqCst)
}

pub fn cancel() {
    GENERATION.fetch_add(1, Ordering::SeqCst);
}

pub struct WhisperAbort {
    generation: u64,
    deadline: Instant,
}

impl WhisperAbort {
    pub fn new(generation: u64, samples: usize) -> Self {
        // Allow long recordings proportionally more time, with two minutes for
        // short dictation. Cancellation remains independent of this deadline.
        let seconds = (samples as f64 / 16000.0 * 10.0).max(120.0);
        Self {
            generation,
            deadline: Instant::now() + Duration::from_secs_f64(seconds),
        }
    }

    pub fn cancelled(&self) -> bool {
        self.generation != generation()
    }

    pub fn timed_out(&self) -> bool {
        Instant::now() >= self.deadline
    }
}

// The caller keeps WhisperAbort alive until the synchronous state.full returns.
pub unsafe extern "C" fn whisper_abort(data: *mut std::ffi::c_void) -> bool {
    let control = &*(data.cast::<WhisperAbort>());
    control.cancelled() || control.timed_out()
}

pub unsafe extern "C" fn whisper_encoder_begin(
    _ctx: *mut whisper_rs::WhisperSysContext,
    _state: *mut whisper_rs::WhisperSysState,
    data: *mut std::ffi::c_void,
) -> bool {
    !whisper_abort(data)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn whisper_abort_handles_cancel_and_deadline() {
        let mut control = WhisperAbort::new(generation(), 16000);
        let ptr = (&mut control as *mut WhisperAbort).cast();
        assert!(!unsafe { whisper_abort(ptr) });
        assert!(unsafe { whisper_encoder_begin(std::ptr::null_mut(), std::ptr::null_mut(), ptr) });
        control.deadline = Instant::now();
        assert!(unsafe { whisper_abort(ptr) });
        assert!(!unsafe { whisper_encoder_begin(std::ptr::null_mut(), std::ptr::null_mut(), ptr) });
        control.deadline = Instant::now() + Duration::from_secs(120);
        cancel();
        assert!(control.cancelled());
        assert!(unsafe { whisper_abort(ptr) });
    }
}
