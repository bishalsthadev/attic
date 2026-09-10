<?php
namespace Attic\Scan;

defined( 'ABSPATH' ) || exit;

final class Finding {

	public const TYPE_OPTION     = 'option';
	public const TYPE_TABLE      = 'table';
	public const TYPE_CRON       = 'cron';
	public const TYPE_TRANSIENT  = 'transient';
	public const TYPE_META       = 'meta';

	public const CONF_HIGH   = 'high';
	public const CONF_REVIEW = 'review';
	public const CONF_INFO   = 'info';

	public const STATE_OPEN        = 'open';
	public const STATE_IGNORED     = 'ignored';
	public const STATE_QUARANTINED = 'quarantined';
	public const STATE_RESTORED    = 'restored';

	public function __construct(
		public readonly string $rule,
		public readonly string $target_type,
		public readonly string $target_key,
		public readonly int $size_bytes = 0,
		public readonly string $confidence = self::CONF_REVIEW,
		public readonly ?string $attributed_slug = null,
		public readonly string $attributed_state = 'unknown',
		public readonly int $code_refs = 0,
		public readonly int $prefix_refs = 0,
		public readonly array $evidence = [],
	) {}

	public static function fingerprint( string $rule, string $type, string $key ): string {
		return sha1( $rule . '|' . $type . '|' . $key );
	}

	public function to_row( int $scan_id ): array {
		return [
			'scan_id'          => $scan_id,
			'rule'             => $this->rule,
			'target_type'      => $this->target_type,
			'target_key'       => $this->target_key,
			'size_bytes'       => $this->size_bytes,
			'confidence'       => $this->confidence,
			'attributed_slug'  => $this->attributed_slug,
			'attributed_state' => $this->attributed_state,
			'code_refs'        => $this->code_refs,
			'prefix_refs'      => $this->prefix_refs,
			'evidence'         => wp_json_encode( $this->evidence ),
			'state'            => self::STATE_OPEN,
			'fingerprint'      => self::fingerprint( $this->rule, $this->target_type, $this->target_key ),
			'first_seen_scan'  => $scan_id,
			'last_seen_scan'   => $scan_id,
		];
	}
}
