import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ZKProofService } from './zk-proof.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('zk-proofs')
export class ZKProofController {
  constructor(private readonly zkProofService: ZKProofService) {}

  /**
   * Generate ZK proof for business data
   */
  @Post('business/generate')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async generateBusinessProof(
    @Req() req: any,
    @Body()
    body: {
      businessData: any;
      privateKey: string;
    },
  ) {
    const proof = await this.zkProofService.generateBusinessDataProof(
      body.businessData,
      body.privateKey,
    );

    return {
      success: true,
      proof: {
        encryptedData: proof.encryptedData,
        zkProof: proof.zkProof,
        dataHash: proof.dataHash,
      },
      message: 'Business data encrypted with ZK proof',
    };
  }

  /**
   * Verify ZK proof
   */
  @Post('business/verify')
  @HttpCode(HttpStatus.OK)
  async verifyBusinessProof(
    @Body()
    body: {
      encryptedData: string;
      zkProof: any;
      dataHash: string;
      verificationKey: string;
    },
  ) {
    const isValid = await this.zkProofService.verifyBusinessDataProof(body);

    return {
      success: true,
      isValid,
      message: isValid ? 'Proof verified' : 'Proof invalid',
    };
  }

  /**
   * Generate range proof (e.g., age verification)
   */
  @Post('range/generate')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async generateRangeProof(
    @Body()
    body: {
      value: number;
      min: number;
      max: number;
      secret: string;
    },
  ) {
    const proof = await this.zkProofService.generateRangeProof(
      body.value,
      body.min,
      body.max,
      body.secret,
    );

    return {
      success: true,
      proof,
      message: `Proved value is between ${body.min} and ${body.max}`,
    };
  }

  /**
   * Verify range proof
   */
  @Post('range/verify')
  @HttpCode(HttpStatus.OK)
  async verifyRangeProof(
    @Body()
    body: {
      proof: any;
      min: number;
      max: number;
    },
  ) {
    const isValid = await this.zkProofService.verifyRangeProof(
      body.proof,
      body.min,
      body.max,
    );

    return {
      success: true,
      isValid,
      message: isValid ? 'Range proof verified' : 'Range proof invalid',
    };
  }

  /**
   * Generate membership proof
   */
  @Post('membership/generate')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async generateMembershipProof(
    @Body()
    body: {
      memberId: string;
      groupMerkleRoot: string;
      membershipPath: string[];
      secret: string;
    },
  ) {
    const proof = await this.zkProofService.generateMembershipProof(
      body.memberId,
      body.groupMerkleRoot,
      body.membershipPath,
      body.secret,
    );

    return {
      success: true,
      proof,
      message: 'Membership proof generated',
    };
  }

  /**
   * Generate selective disclosure proof
   */
  @Post('selective-disclosure/generate')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async generateSelectiveDisclosure(
    @Body()
    body: {
      attributes: Record<string, any>;
      revealedAttributes: string[];
      secret: string;
    },
  ) {
    const result = await this.zkProofService.generateSelectiveDisclosureProof(
      body.attributes,
      body.revealedAttributes,
      body.secret,
    );

    return {
      success: true,
      proof: result.proof,
      revealedData: result.revealedData,
      message: 'Selective disclosure proof generated',
    };
  }

  /**
   * Build Merkle tree for group
   */
  @Post('merkle/build')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async buildMerkleTree(
    @Body()
    body: {
      members: string[];
    },
  ) {
    const { root, tree } = this.zkProofService.buildMerkleTree(body.members);

    return {
      success: true,
      root,
      treeDepth: tree.length,
      message: 'Merkle tree built',
    };
  }

  /**
   * Get Merkle proof for member
   */
  @Post('merkle/proof')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getMerkleProof(
    @Body()
    body: {
      members: string[];
      memberIndex: number;
    },
  ) {
    const proof = this.zkProofService.getMerkleProof(
      body.members,
      body.memberIndex,
    );

    return {
      success: true,
      proof,
      message: 'Merkle proof generated',
    };
  }
}
