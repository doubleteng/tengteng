import numpy as np
from PIL import Image
import oidn


def encode(source, target):
    im = Image.open(source).convert("RGB")
    v = np.asarray(im).astype(np.float32) / 255
    c = np.ascontiguousarray(
        np.where(v < 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    )
    out = np.empty_like(c)
    dev = oidn.NewDevice()
    oidn.CommitDevice(dev)
    filt = oidn.NewFilter(dev, "RT")
    for name, data in [("color", c), ("output", out)]:
        oidn.SetSharedFilterImage(filt, name, data, oidn.FORMAT_FLOAT3, *im.size)
    oidn.CommitFilter(filt)
    oidn.ExecuteFilter(filt)
    if oidn.GetDeviceError(dev):
        raise RuntimeError("Denoising did not finish")
    oidn.ReleaseFilter(filt)
    oidn.ReleaseDevice(dev)
    # Preserve high-frequency material and rail edges without the residual single-sample color sparks.
    out = out * 0.94 + c * 0.06
    srgb = np.where(
        out <= 0.0031308, 12.92 * out, 1.055 * np.maximum(out, 0) ** (1 / 2.4) - 0.055
    )
    target.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray((srgb.clip(0, 1) * 255 + 0.5).astype("uint8")).save(
        target, format="WEBP", quality=91, method=5
    )
