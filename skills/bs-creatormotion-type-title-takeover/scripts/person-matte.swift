import CoreImage
import CoreVideo
import Foundation
import Vision

let input = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
let output = URL(fileURLWithPath: CommandLine.arguments[2], isDirectory: true)
let frames = try FileManager.default.contentsOfDirectory(atPath: input.path).filter { $0.hasSuffix(".png") }.sorted()
guard !frames.isEmpty else { throw NSError(domain: "No video frames", code: 1) }
let context = CIContext()
let colorSpace = CGColorSpace(name: CGColorSpace.sRGB)!
let request = VNGeneratePersonSegmentationRequest()
request.qualityLevel = .balanced
request.outputPixelFormat = kCVPixelFormatType_OneComponent8
let sequence = VNSequenceRequestHandler()
for name in frames {
    try autoreleasepool {
        guard let image = CIImage(contentsOf: input.appendingPathComponent(name)) else {
            throw NSError(domain: "Unreadable frame \(name)", code: 2)
        }
        try sequence.perform([request], on: image)
        guard let result = request.results?.first else { throw NSError(domain: "Missing person mask", code: 3) }
        let mask = CIImage(cvPixelBuffer: result.pixelBuffer)
        let transform = CGAffineTransform(scaleX: image.extent.width / mask.extent.width, y: image.extent.height / mask.extent.height)
        let cutout = image.applyingFilter("CIBlendWithMask", parameters: [
            kCIInputMaskImageKey: mask.transformed(by: transform),
            kCIInputBackgroundImageKey: CIImage(color: .clear).cropped(to: image.extent)
        ])
        try context.writePNGRepresentation(of: cutout, to: output.appendingPathComponent(name), format: .RGBA8, colorSpace: colorSpace)
    }
}
